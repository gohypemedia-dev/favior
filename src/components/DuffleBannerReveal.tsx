"use client";

import { useRef, type ReactNode } from "react";
import { easeInOut, motion, useScroll, useTransform } from "framer-motion";
import styles from "@/app/promo-banner.module.css";

export default function DuffleBannerReveal({ children }: { children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: track,
    offset: ["start end", "end start"],
  });
  const { scrollYProgress: entryProgress } = useScroll({
    target: track,
    offset: ["start end", "end end"],
  });
  const opening = useTransform(entryProgress, [0.3, 0.7], [0, 1], { ease: easeInOut });
  const closing = useTransform(scrollYProgress, [0.68, 1], [1, 0], { ease: easeInOut });
  const reveal = useTransform(() => Math.min(opening.get(), closing.get()));
  const clipPath = useTransform(
    reveal,
    [0, 1],
    ["inset(10% 13% round 16px)", "inset(0% 0% round 0px)"],
  );

  return (
    <div ref={track} className={styles.duffleRevealTrack}>
      <motion.section className={`${styles.banner} ${styles.duffleReveal}`} style={{ clipPath }}>
        {children}
      </motion.section>
    </div>
  );
}
