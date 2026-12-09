"use client";

import { useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import styles from "./ProductCardRow.module.css";

type ProductCardRowProps<T> = {
  items: T[];
  expanded?: boolean;
  renderCard: (item: T) => ReactNode;
};

export function ProductCardRow<T extends { id: string }>({
  items,
  expanded = false,
  renderCard,
}: ProductCardRowProps<T>) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [rotation, setRotation] = useState(0);
  const count = items.length;
  const start = count ? rotation % count : 0;
  const visibleItems = expanded ? items : [...items.slice(start), ...items.slice(0, start)];

  function move(direction: -1 | 1) {
    const row = rowRef.current;
    if (!row || count < 2) return;

    const end = row.scrollWidth - row.clientWidth;
    if (end <= 1) {
      setRotation((current) => (current + direction + count) % count);
      return;
    }

    const step = row.children[1].getBoundingClientRect().left - row.children[0].getBoundingClientRect().left;
    const position = row.scrollLeft;
    let target = position + step * direction;
    if (direction === 1 && position >= end - 1) target = 0;
    if (direction === -1 && position <= 1) target = end;

    row.scrollTo({
      left: target,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  return (
    <div className={styles.productRow}>
      {!expanded && count > 1 && (
        <>
          <button type="button" className={`${styles.arrow} ${styles.previous}`} aria-label="Previous product" onClick={() => move(-1)}>
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <button type="button" className={`${styles.arrow} ${styles.next}`} aria-label="Next product" onClick={() => move(1)}>
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </>
      )}
      <div ref={rowRef} className={expanded ? styles.expanded : styles.products}>
        {visibleItems.map((item) => (
          <div key={item.id} className={styles.slide}>{renderCard(item)}</div>
        ))}
      </div>
    </div>
  );
}
