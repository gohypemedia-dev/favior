import { after, type NextRequest } from "next/server";
import { sendPasswordReset } from "@/lib/server/auth/password-reset";
import { checkRateLimit } from "@/lib/server/auth/rate-limit";
import { loginSchema } from "@/lib/server/validators";

export const maxDuration = 45;

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    || request.headers.get("x-real-ip") || "unknown";
  if (!checkRateLimit(`forgot-password:${ip}`).success) {
    return Response.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = loginSchema.shape.email.safeParse(
    typeof body?.email === "string" ? body.email.trim().toLowerCase() : body?.email,
  );
  if (!parsed.success) {
    return Response.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  after(async () => {
    try {
      await sendPasswordReset(parsed.data);
    } catch (error) {
      const code = error && typeof error === "object" && "code" in error ? error.code : undefined;
      console.error(
        "Favior password reset email could not be sent.",
        typeof code === "string" && /^[A-Z][A-Z0-9_]{1,30}$/.test(code) ? code : "UNKNOWN",
      );
    }
  });
  return Response.json({ success: true }, { status: 202 });
}
