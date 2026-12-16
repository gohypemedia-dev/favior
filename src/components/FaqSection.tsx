"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { faqs } from "@/lib/faq";

const PREVIEW_COUNT = 5;

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [showAll, setShowAll] = useState(false);
  const listId = useId();
  const visibleFaqs = showAll ? faqs : faqs.slice(0, PREVIEW_COUNT);

  const toggle = (i: number) => setOpenIndex((current) => current === i ? null : i);

  const toggleMore = () => {
    if (showAll && openIndex !== null && openIndex >= PREVIEW_COUNT) {
      setOpenIndex(null);
    }
    setShowAll(!showAll);
  };

  return (
    <section className="faq-section">
      {/* Giant Centered Background Watermark */}
      <div className="faq-bg-watermark" aria-hidden="true">
        FAQs
      </div>

      <div className="faq-inner">
        <h2 className="faq-main-heading">NEED HELP?</h2>

        <div className="faq-list" id={listId}>
          {visibleFaqs.map((item, i) => (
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
        {faqs.length > PREVIEW_COUNT && (
          <button
            type="button"
            className="faq-more-button"
            onClick={toggleMore}
            aria-controls={listId}
            aria-expanded={showAll}
          >
            {showAll ? "Show less" : "Show more"}
          </button>
        )}
      </div>
    </section>
  );
}
