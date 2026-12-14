"use server";

import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/server/dal/auth";
import { sendNewsletterWelcomeEmail } from "@/lib/server/newsletter-email";

export type SubscriptionState = {
  status: "idle" | "success" | "error";
  message: string;
};

export async function subscribeToNewsletter(
  _previous: SubscriptionState,
  formData: FormData,
): Promise<SubscriptionState> {
  const value = formData.get("email");
  const email = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { status: "error", message: "Enter a valid email address." };
  }
  if (formData.get("consent") !== "yes") {
    return { status: "error", message: "Please agree to receive marketing emails." };
  }

  try {
    const { count } = await db.newsletterSubscriber.createMany({
      data: { email },
      skipDuplicates: true,
    });
    if (count > 0) {
      const user = await getCurrentUser().catch(() => null);
      const firstName = user?.email.trim().toLowerCase() === email
        ? user.name.trim().split(/\s+/)[0]
        : undefined;
      await sendNewsletterWelcomeEmail(email, firstName).catch(() => {
        console.error("Newsletter welcome email could not be sent.");
      });
    }
    return { status: "success", message: "You're subscribed to the Favior newsletter." };
  } catch {
    return { status: "error", message: "We couldn't save your subscription. Please try again." };
  }
}
