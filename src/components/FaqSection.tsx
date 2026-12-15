"use client";

import { useState } from "react";
import Link from "next/link";
import { faqs } from "@/lib/faq";

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggle = (i: number) => setOpenIndex((current) => current === i ? null : i);

  return (
    <section className="faq-section">
      {/* Giant Centered Background Watermark */}
      <div className="faq-bg-watermark" aria-hidden="true">
        FAQs
      </div>

      <div className="faq-inner">
        <h2 className="faq-main-heading">NEED HELP?</h2>

        <div className="faq-list">
          {faqs.map((item, i) => (
            <div key={item.q} className={`faq-item ${openIndex === i ? "open" : ""}`}>
              <button
                type="button"
                className="faq-question"
                onClick={() => toggle(i)}
                aria-expanded={openIndex === i}
              >
                <span>{item.q}</span>
                <span className="faq-icon-box">{openIndex === i ? "−" : "+"}</span>
              </button>
              <div className="faq-answer-wrap" aria-hidden={openIndex !== i}>
                <div className="faq-answer-inner">
                  <p className="faq-answer">
                    {item.a}
                    {item.link && (
                      <>{" "}<Link href={item.link.href} className="font-semibold underline" tabIndex={openIndex === i ? undefined : -1}>{item.link.label}</Link></>
                    )}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
