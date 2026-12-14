"use client";

import React, { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";

export function ContactForm() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("Order Inquiry");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedTicket, setSubmittedTicket] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName, lastName, email, subject, message }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to send message. Please try again.");
        return;
      }

      setSubmittedTicket(data.ticketId || "SENT");
      setFirstName("");
      setLastName("");
      setEmail("");
      setSubject("Order Inquiry");
      setMessage("");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submittedTicket) {
    return (
      <div style={{ textAlign: "center", padding: "2rem 1rem", display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem" }}>
        <div style={{ width: "56px", height: "56px", borderRadius: "9999px", backgroundColor: "#dcfce7", color: "#15803d", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <CheckCircle2 size={28} />
        </div>
        <h3 style={{ margin: 0, fontSize: "1.25rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.02em", color: "#18181b" }}>
          Message Sent Successfully
        </h3>
        <p style={{ margin: 0, color: "#52525b", fontSize: "0.95rem", maxWidth: "400px", lineHeight: 1.6 }}>
          Thank you for contacting Favior. Your reference ID is <strong>{submittedTicket}</strong>. We aim to respond within 24–48 business hours.
        </p>
        <button
          type="button"
          onClick={() => setSubmittedTicket(null)}
          style={{
            marginTop: "0.75rem",
            padding: "0.75rem 1.75rem",
            backgroundColor: "#000",
            color: "#fff",
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            fontSize: "0.75rem",
            borderRadius: "9999px",
            border: "none",
            cursor: "pointer",
          }}
        >
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      {error && (
        <div style={{ backgroundColor: "#fef2f2", border: "1px solid #fecaca", color: "#dc2626", padding: "0.75rem 1rem", borderRadius: "0.75rem", fontSize: "0.875rem", fontWeight: 500 }}>
          {error}
        </div>
      )}

      <div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem" }}>
        <div style={{ flex: "1 1 200px", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          <label htmlFor="first-name" style={{ fontSize: "0.875rem", fontWeight: 700, color: "#18181b", textTransform: "uppercase", letterSpacing: "0.025em" }}>First Name</label>
          <input
            type="text"
            id="first-name"
            name="first-name"
            required
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            style={{ width: "100%", boxSizing: "border-box", backgroundColor: "#fff", border: "1px solid #e4e4e7", borderRadius: "0.75rem", padding: "0.75rem 1rem", fontSize: "1rem", outline: "none" }}
          />
        </div>
        <div style={{ flex: "1 1 200px", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          <label htmlFor="last-name" style={{ fontSize: "0.875rem", fontWeight: 700, color: "#18181b", textTransform: "uppercase", letterSpacing: "0.025em" }}>Last Name</label>
          <input
            type="text"
            id="last-name"
            name="last-name"
            required
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            style={{ width: "100%", boxSizing: "border-box", backgroundColor: "#fff", border: "1px solid #e4e4e7", borderRadius: "0.75rem", padding: "0.75rem 1rem", fontSize: "1rem", outline: "none" }}
          />
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
        <label htmlFor="email" style={{ fontSize: "0.875rem", fontWeight: 700, color: "#18181b", textTransform: "uppercase", letterSpacing: "0.025em" }}>Email Address</label>
        <input
          type="email"
          id="email"
          name="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{ width: "100%", boxSizing: "border-box", backgroundColor: "#fff", border: "1px solid #e4e4e7", borderRadius: "0.75rem", padding: "0.75rem 1rem", fontSize: "1rem", outline: "none" }}
        />
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
        <label htmlFor="subject" style={{ fontSize: "0.875rem", fontWeight: 700, color: "#18181b", textTransform: "uppercase", letterSpacing: "0.025em" }}>Subject</label>
        <select
          id="subject"
          name="subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          style={{ width: "100%", boxSizing: "border-box", backgroundColor: "#fff", border: "1px solid #e4e4e7", borderRadius: "0.75rem", padding: "0.75rem 1rem", fontSize: "1rem", outline: "none", appearance: "none" }}
        >
          <option>Order Inquiry</option>
          <option>Product Question</option>
          <option>Returns &amp; Exchanges</option>
          <option>Other</option>
        </select>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
        <label htmlFor="message" style={{ fontSize: "0.875rem", fontWeight: 700, color: "#18181b", textTransform: "uppercase", letterSpacing: "0.025em" }}>Message</label>
        <textarea
          id="message"
          name="message"
          rows={5}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          style={{ width: "100%", boxSizing: "border-box", backgroundColor: "#fff", border: "1px solid #e4e4e7", borderRadius: "0.75rem", padding: "0.75rem 1rem", fontSize: "1rem", outline: "none", resize: "none" }}
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        style={{
          marginTop: "1rem",
          alignSelf: "flex-start",
          display: "inline-flex",
          alignItems: "center",
          gap: "0.5rem",
          padding: "1rem 2rem",
          backgroundColor: "#000",
          color: "#fff",
          fontWeight: 700,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          fontSize: "0.875rem",
          borderRadius: "9999px",
          border: "none",
          cursor: isSubmitting ? "not-allowed" : "pointer",
          opacity: isSubmitting ? 0.7 : 1,
        }}
      >
        {isSubmitting && <Loader2 size={16} className="animate-spin" />}
        {isSubmitting ? "Sending..." : "Send Message"}
      </button>
    </form>
  );
}
