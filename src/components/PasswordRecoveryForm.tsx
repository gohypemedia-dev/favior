"use client";

import { useId, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Eye, EyeOff } from "lucide-react";
import Navbar from "@/components/Navbar";
import styles from "./PasswordRecoveryForm.module.css";

function ResetPasswordField({ label, name }: { label: string; name: string }) {
  const id = useId();
  const [visible, setVisible] = useState(false);

  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <div className={styles.passwordInput}>
        <input id={id} type={visible ? "text" : "password"} name={name} autoComplete="new-password" minLength={8} maxLength={72} required />
        <button
          type="button"
          className={styles.visibilityToggle}
          aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
          aria-controls={id}
          onClick={() => setVisible((value) => !value)}
        >
          {visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
}

export default function PasswordRecoveryForm({ mode }: { mode: "request" | "reset" }) {
  const isReset = mode === "reset";
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [complete, setComplete] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const password = form.get("password");
    if (isReset && password !== form.get("confirmPassword")) {
      setError("Passwords do not match.");
      return;
    }

    setPending(true);
    try {
      const endpoint = isReset ? "reset-password" : "forgot-password";
      const response = await fetch(`/api/auth/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isReset
          ? { token: window.location.hash.slice(1), password }
          : { email: form.get("email") }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error || "Something went wrong. Please try again.");
        return;
      }

      if (isReset) window.history.replaceState(null, "", window.location.pathname);
      setComplete(true);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className={styles.page}>
      <Navbar />
      <main className={styles.main}>
        <div className={styles.panel}>
          <div className={styles.photo} aria-hidden="true">
            <Image src="/duffle-hero-studio.webp" alt="" fill sizes="(min-width: 850px) 540px, 0px" />
          </div>
          <div className={styles.content}>
            <h1 className={styles.title}>
              {isReset ? "Set a new password" : "Forgot your password?"}
            </h1>
            {complete ? (
              <p role="status" className={styles.status}>
                {isReset
                  ? "Your password has been reset. You can now sign in with your new password."
                  : "If this email is linked to an account with a password, you’ll receive a reset link shortly. Check your spam folder if you don’t see it. If you signed up with Google, use Continue with Google to sign in."}
              </p>
            ) : (
              <>
                <p className={styles.description}>
                  {isReset
                    ? "Choose a new password with at least 8 characters."
                    : "Enter the email address you use to sign in and we’ll send you a link to reset your password."}
                </p>
                <form method="post" onSubmit={submit} className={styles.form}>
                  {isReset ? (
                    <>
                      <ResetPasswordField label="New password" name="password" />
                      <ResetPasswordField label="Confirm new password" name="confirmPassword" />
                    </>
                  ) : (
                    <label className={styles.field}>
                      Email address
                      <input type="email" name="email" autoComplete="email" placeholder="you@example.com" maxLength={254} required />
                    </label>
                  )}
                  {error && <p role="alert" className={styles.error}>{error}</p>}
                  <button type="submit" disabled={pending} className={styles.submit}>
                    {pending ? "Please wait…" : isReset ? "Reset password" : "Send reset link"}
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </button>
                </form>
              </>
            )}
            <div className={styles.links}>
              <Link href="/login"><ArrowLeft size={16} aria-hidden="true" /> Back to sign in</Link>
              {isReset && !complete && (
                <Link href="/forgot-password">Request a new reset link</Link>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
