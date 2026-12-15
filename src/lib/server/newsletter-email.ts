import "server-only";

import { sendStoreEmail } from "@/lib/server/email";

export async function sendNewsletterWelcomeEmail(email: string, firstName?: string) {
  await sendStoreEmail({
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
