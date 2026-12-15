import "server-only";

import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { generateSessionToken, hashToken } from "@/lib/server/auth/session-utils";
import { getUserByEmail } from "@/lib/server/dal/users.dal";
import { sendStoreEmail } from "@/lib/server/email";

const RESET_LIFETIME_MINUTES = 30;
const RESEND_DELAY_MS = 60_000;

export async function sendPasswordReset(email: string) {
  const user = await getUserByEmail(email);
  if (user?.role !== "CUSTOMER" || !user.passwordHash) return;

  const token = generateSessionToken();
  const siteUrl = process.env.APP_URL?.trim() || (process.env.NODE_ENV === "development"
    ? "http://localhost:3000"
    : "https://favior-seven.vercel.app");
  const resetUrl = new URL("/reset-password", siteUrl);
  resetUrl.hash = token;
  const now = new Date();
  const reset = {
    tokenHash: hashToken(token),
    credential: hashToken(user.passwordHash),
    requestedAt: now,
    expiresAt: new Date(now.getTime() + RESET_LIFETIME_MINUTES * 60_000),
  };

  const issued = await db.$executeRaw`
    INSERT INTO password_resets (user_id, token_hash, credential, requested_at, expires_at)
    VALUES (${user.id}, ${reset.tokenHash}, ${reset.credential}, ${now}, ${reset.expiresAt})
    ON CONFLICT (user_id) DO UPDATE SET
      token_hash = EXCLUDED.token_hash,
      credential = EXCLUDED.credential,
      requested_at = EXCLUDED.requested_at,
      expires_at = EXCLUDED.expires_at
    WHERE password_resets.requested_at <= ${new Date(now.getTime() - RESEND_DELAY_MS)}
  `;
  if (issued !== 1) return;

  try {
    await sendStoreEmail({
      to: user.email,
      subject: "Reset your Favior password",
      text: [
        "Use this link to set a new password for your Favior account:",
        resetUrl.toString(),
        `This link expires in ${RESET_LIFETIME_MINUTES} minutes and can only be used once.`,
        "If you did not request a password reset, you can ignore this email.",
      ].join("\n\n"),
    });
  } catch (error) {
    await db.$executeRaw`DELETE FROM password_resets WHERE token_hash = ${reset.tokenHash}`;
    throw error;
  }
}

export async function resetPassword(token: string, password: string) {
  const tokenHash = hashToken(token);
  const [reset] = await db.$queryRaw<{ userId: string; credential: string; passwordHash: string }[]>`
    SELECT r.user_id AS "userId", r.credential, u.password_hash AS "passwordHash"
    FROM password_resets r
    JOIN users u ON u.id = r.user_id
    WHERE r.token_hash = ${tokenHash} AND r.expires_at > ${new Date()}
      AND u.role = 'CUSTOMER'
  `;
  if (!reset || reset.credential !== hashToken(reset.passwordHash)) return false;

  const passwordHash = await bcrypt.hash(password, 12);
  return db.$transaction(async (tx) => {
    const used = await tx.$executeRaw`
      DELETE FROM password_resets WHERE token_hash = ${tokenHash} AND expires_at > ${new Date()}
    `;
    if (used !== 1) return false;

    const updated = await tx.user.updateMany({
      where: { id: reset.userId, role: "CUSTOMER", passwordHash: reset.passwordHash },
      data: { passwordHash },
    });
    if (updated.count !== 1) return false;

    await tx.session.deleteMany({ where: { userId: reset.userId } });
    return true;
  });
}
