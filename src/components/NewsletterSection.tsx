"use client";

import { useActionState, useState } from "react";
import { ArrowRight } from "lucide-react";
import { subscribeToNewsletter, type SubscriptionState } from "@/lib/server/actions/newsletter.actions";
import styles from "./NewsletterSection.module.css";

export default function NewsletterSection() {
  const [state, formAction, pending] = useActionState<SubscriptionState, FormData>(subscribeToNewsletter, {
    status: "idle",
    message: "",
  });
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);

  return (
    <section className={styles.section} aria-labelledby="newsletter-heading">
      <div className={styles.panel}>
        <h2 id="newsletter-heading">Join Our Newsletter</h2>
        <p className={styles.description}>Get Favior product drops, restock updates and exclusive offers in your inbox.</p>
        <form action={formAction} className={styles.form}>
          {state.status !== "success" && (
            <>
              <div className={styles.fields}>
                <input
                  className={styles.firstName}
                  aria-label="First name"
                  name="firstName"
                  autoComplete="given-name"
                  placeholder="First name"
                  value={firstName}
                  onChange={(event) => setFirstName(event.target.value)}
                  maxLength={60}
                  required
                />
                <input
                  aria-label="Email address"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  maxLength={254}
                  required
                />
                <button type="submit" disabled={pending || !firstName.trim() || !email.trim() || !consent}>
                  {pending ? "Subscribing…" : "Subscribe"}
                  <ArrowRight size={22} aria-hidden="true" />
                </button>
              </div>
              <label className={styles.consent}>
                <input
                  type="checkbox"
                  name="consent"
                  value="yes"
                  checked={consent}
                  onChange={(event) => setConsent(event.target.checked)}
                  required
                />
                <span>I agree to receive marketing emails from Favior.</span>
              </label>
            </>
          )}
          <p role="status" className={state.message ? styles.message : undefined}>{state.message}</p>
        </form>
      </div>
    </section>
  );
}
