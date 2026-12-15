"use client";

import { useActionState } from "react";
import { changeProfilePassword } from "@/lib/server/actions/profile.actions";

const passwordFields = [
  { name: "currentPassword", label: "Current password", autoComplete: "current-password" },
  { name: "newPassword", label: "New password", autoComplete: "new-password", minLength: 8 },
  { name: "confirmPassword", label: "Confirm new password", autoComplete: "new-password", minLength: 8 },
];

export default function PasswordForm({ hasPassword }: { hasPassword: boolean }) {
  const [state, action, pending] = useActionState(changeProfilePassword, {});
  const label = hasPassword ? "Change Password" : "Add Password";
  const fields = hasPassword ? passwordFields : passwordFields.slice(1);

  return (
    <section id="change-password" aria-labelledby="change-password-heading" style={{ marginTop: "32px", scrollMarginTop: "96px" }}>
      <h3 id="change-password-heading" style={{ fontSize: "14px", fontWeight: 700, margin: "0 0 12px" }}>
        {label}
      </h3>
      <form action={action} style={{ display: "grid", gap: "16px", padding: "clamp(16px, 4vw, 32px)", border: "1px solid #e4e4e7" }}>
        {fields.map(({ name, label, autoComplete, minLength }) => (
          <label key={name} style={{ display: "grid", gap: "8px", fontSize: "13px", fontWeight: 600 }}>
            {label}
            <input
              name={name}
              type="password"
              autoComplete={autoComplete}
              minLength={minLength}
              required
              style={{ width: "100%", boxSizing: "border-box", padding: "12px", border: "1px solid #d4d4d8", fontSize: "16px", fontWeight: 400 }}
            />
          </label>
        ))}
        {state.error && <p role="alert" style={{ margin: 0, color: "#991b1b", fontSize: "13px" }}>{state.error}</p>}
        {state.success && (
          <p role="status" style={{ margin: 0, color: "#065f46", fontSize: "13px" }}>
            {state.success === "added"
              ? "Password added. You can now sign in with your email and password."
              : "Password changed. Other sessions were signed out."}
          </p>
        )}
        <button
          type="submit"
          disabled={pending}
          style={{ background: "#000", color: "#fff", minHeight: "44px", padding: "12px", fontSize: "13px", fontWeight: 700, opacity: pending ? 0.7 : 1 }}
        >
          {pending ? "Saving password…" : label}
        </button>
      </form>
    </section>
  );
}
