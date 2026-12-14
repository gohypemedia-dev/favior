import "server-only";

import nodemailer from "nodemailer";

export async function sendNewsletterWelcomeEmail(email: string, firstName?: string) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env;
  const host = SMTP_HOST?.trim();
  const port = Number(SMTP_PORT);
  if (!host || !Number.isInteger(port) || port < 1 || port > 65_535 || !SMTP_USER || !SMTP_PASS || !SMTP_FROM) {
    throw new Error("Newsletter SMTP is not configured.");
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

  await transport.sendMail({
    from: SMTP_FROM,
    replyTo: SMTP_FROM,
    to: email,
    subject: "Thank you for subscribing to Favior",
    text: [
      firstName ? `Hello ${firstName},` : "Hello,",
      "Thank you for subscribing to the Favior newsletter. We're glad to have you here.",
      "Your subscription is confirmed. We'll email you when new fitness essentials launch, popular products come back in stock, or we have an offer to share with subscribers.",
      "In the meantime, explore our gym shakers, duffle bags, towels and kits for your next workout:\nhttps://favior-seven.vercel.app/collections",
      "If you have a question about a product, you can reply to this email and reach the Favior team.",
      "Warm regards,\nTeam Favior\nhttps://favior-seven.vercel.app/",
    ].join("\n\n"),
  });
}
