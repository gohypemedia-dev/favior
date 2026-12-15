import { resetPassword } from "@/lib/server/auth/password-reset";
import { clearSessionCookie } from "@/lib/server/auth/session-utils";
import { loginSchema } from "@/lib/server/validators";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (typeof body?.token !== "string" || !/^[0-9a-f]{64}$/.test(body.token)) {
    return Response.json({ error: "This reset link is invalid or expired. Request a new one." }, { status: 400 });
  }

  const password = loginSchema.shape.password.safeParse(body.password);
  if (!password.success || Buffer.byteLength(password.data, "utf8") > 72) {
    return Response.json({
      error: "Use at least 8 characters and no more than 72 UTF-8 bytes.",
    }, { status: 400 });
  }

  try {
    if (!(await resetPassword(body.token, password.data))) {
      return Response.json({ error: "This reset link is invalid or expired. Request a new one." }, { status: 400 });
    }
    await clearSessionCookie();
    return Response.json({ success: true });
  } catch (error) {
    const code = error && typeof error === "object" && "code" in error ? error.code : undefined;
    console.error(
      "Favior password reset could not be completed.",
      typeof code === "string" && /^[A-Z][A-Z0-9_]{1,30}$/.test(code) ? code : error instanceof TypeError ? "TYPE_ERROR" : "UNKNOWN",
    );
    return Response.json({ error: "Could not reset your password. Please try again." }, { status: 500 });
  }
}
