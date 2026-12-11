import { createHash, randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { setSessionCookie } from "@/lib/server/auth/session-utils";
import { createSession } from "@/lib/server/dal/sessions.dal";
import { createGoogleUser, getUserByEmail, getUserByGoogleSubject } from "@/lib/server/dal/users.dal";
import { getLocalRedirect } from "@/lib/auth-redirect";

const cookieName = "favior_google_oauth";
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/api/auth/google",
};

function googleLoginError(status: string, destination?: string | null) {
  const params = new URLSearchParams({ google: status });
  if (destination) params.set("redirectTo", destination);
  return `/login?${params}`;
}

function redirect(location: string) {
  return new NextResponse(null, {
    status: 303,
    headers: { Location: location, "Cache-Control": "no-store" },
  });
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const requestedDestination = getLocalRedirect(params.get("redirectTo"));
  const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI } = process.env;
  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET || !GOOGLE_REDIRECT_URI) {
    return redirect(googleLoginError("unavailable", requestedDestination));
  }

  if (!params.has("code") && !params.has("error") && !params.has("state")) {
    const state = randomBytes(32).toString("base64url");
    const verifier = randomBytes(32).toString("base64url");
    const google = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    google.search = new URLSearchParams({
      client_id: GOOGLE_CLIENT_ID,
      redirect_uri: GOOGLE_REDIRECT_URI,
      response_type: "code",
      scope: "openid email profile",
      state,
      code_challenge: createHash("sha256").update(verifier).digest("base64url"),
      code_challenge_method: "S256",
    }).toString();
    const response = redirect(google.href);
    response.cookies.set(cookieName, JSON.stringify({ state, verifier, destination: requestedDestination }), {
      ...cookieOptions,
      maxAge: 600,
    });
    return response;
  }

  function finish(location: string) {
    const response = redirect(location);
    response.cookies.set(cookieName, "", { ...cookieOptions, maxAge: 0 });
    return response;
  }

  let failed = googleLoginError("failed");
  const code = params.get("code");
  const flowCookie = request.cookies.get(cookieName)?.value;
  if (!flowCookie) return finish(failed);

  try {
    const { state, verifier, destination } = JSON.parse(flowCookie);
    if (typeof state !== "string" || state !== params.get("state")) return finish(failed);
    const returnTo = getLocalRedirect(destination);
    failed = googleLoginError("failed", returnTo);
    if (!code || params.has("error")) return finish(failed);

    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      body: new URLSearchParams({
        code,
        client_id: GOOGLE_CLIENT_ID,
        client_secret: GOOGLE_CLIENT_SECRET,
        redirect_uri: GOOGLE_REDIRECT_URI,
        grant_type: "authorization_code",
        code_verifier: verifier,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!tokenResponse.ok) return finish(failed);
    const { access_token: accessToken } = await tokenResponse.json();
    if (typeof accessToken !== "string") return finish(failed);

    const profileResponse = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (!profileResponse.ok) return finish(failed);
    const profile = await profileResponse.json();
    if (profile.email_verified !== true || typeof profile.email !== "string" ||
        typeof profile.sub !== "string" || !profile.sub) {
      return finish(failed);
    }

    const email = profile.email.trim().toLowerCase();
    if (!email) return finish(failed);
    let user = await getUserByGoogleSubject(profile.sub);
    if (!user) {
      if (await getUserByEmail(email)) {
        return finish(googleLoginError("existing-account", returnTo));
      }
      const name = typeof profile.name === "string" ? profile.name.trim() : "";
      try {
        user = await createGoogleUser(profile.sub, email, name || email);
      } catch (error) {
        user = await getUserByGoogleSubject(profile.sub);
        if (!user) throw error;
      }
    }
    if (user.role !== "CUSTOMER") return finish(failed);

    const { token } = await createSession(user.id);
    await setSessionCookie(token);
    return finish(returnTo ?? "/profile");
  } catch {
    return finish(failed);
  }
}
