import "server-only";

import nodemailer from "nodemailer";

const shopUrl = "https://favior-seven.vercel.app/collections";
const privacyUrl = "https://favior-seven.vercel.app/privacy-policy";
const subject = "Welcome to Favior. You’re on the list!";
const message = "Thanks for subscribing to the Favior newsletter. Keep an eye on your inbox for new product drops, restocks, and exclusive offers.";

const welcomeHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Welcome to Favior</title>
</head>
<body style="margin:0;padding:0;background:#f5f3ef;color:#141414;font-family:Arial,sans-serif;">
  <div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">Your Favior newsletter subscription is confirmed.</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f5f3ef;">
    <tr>
      <td align="center" style="padding:32px 16px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#ffffff;border:1px solid #e5e1da;border-radius:16px;">
          <tr>
            <td style="padding:26px 28px;border-bottom:1px solid #eeebe6;font-size:30px;font-weight:800;letter-spacing:-1px;">
              favior<span style="color:#d71920;">.</span>
            </td>
          </tr>
          <tr>
            <td style="padding:36px 28px;">
              <h1 style="margin:0 0 16px;font-size:30px;line-height:1.15;letter-spacing:-0.8px;">You’re on the list.</h1>
              <p style="margin:0 0 24px;color:#4b4b4b;font-size:16px;line-height:1.6;">${message}</p>
              <table role="presentation" cellspacing="0" cellpadding="0">
                <tr>
                  <td bgcolor="#141414" style="border-radius:24px;">
                    <a href="${shopUrl}" style="display:inline-block;padding:14px 24px;color:#ffffff;font-size:14px;font-weight:700;text-decoration:none;">Explore the collection</a>
                  </td>
                </tr>
              </table>
              <p style="margin:28px 0 0;font-size:14px;line-height:1.5;">Team Favior</p>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 28px;border-top:1px solid #eeebe6;color:#626262;font-size:12px;line-height:1.6;">
              You received this email because you subscribed to the Favior newsletter.
              <a href="${privacyUrl}" style="color:#414141;text-decoration:underline;">Privacy Policy</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

export async function sendNewsletterWelcomeEmail(email: string) {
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
    to: email,
    subject,
    text: ["You’re on the list.", message, `Explore the collection: ${shopUrl}`, "Team Favior", `Privacy Policy: ${privacyUrl}`].join("\n\n"),
    html: welcomeHtml,
  });
}
