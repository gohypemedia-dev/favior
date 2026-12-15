import "server-only";

import nodemailer from "nodemailer";

export async function sendStoreEmail(message: { to: string; subject: string; text: string }) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env;
  const host = SMTP_HOST?.trim();
  const port = Number(SMTP_PORT);
  if (!host || !Number.isInteger(port) || port < 1 || port > 65_535 || !SMTP_USER || !SMTP_PASS || !SMTP_FROM) {
    throw new Error("Store SMTP is not configured.");
  }

  const transport = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    requireTLS: port !== 465,
    auth: {
      user: SMTP_USER.trim(),
      pass: host === "smtp.gmail.com" ? SMTP_PASS.replace(/\s/g, "") : SMTP_PASS,
    },
    connectionTimeout: 8_000,
    greetingTimeout: 8_000,
    socketTimeout: 12_000,
  });

  await transport.sendMail({ from: SMTP_FROM, replyTo: SMTP_FROM, ...message });
}
