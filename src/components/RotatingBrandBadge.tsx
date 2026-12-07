"use client";

import Image from "next/image";
import { useEffect, useRef, type CSSProperties } from "react";
import styles from "./RotatingBrandBadge.module.css";

const letters = Array.from("FAVIOR • PREMIUM FITNESS ESSENTIALS • ");
const idleSpeed = 14;

export function RotatingBrandBadge() {
  const badge = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = badge.current;
    const text = ring.current;
    if (!root || !text) return;

    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame: number | null = null;
    let visible = false;
    let angle = 0;
    let speed = idleSpeed;
    let direction = 1;
    let impulse = 0;
    let lastFrame = 0;
    let lastScroll = 0;
    let previousY = window.scrollY;

    function rotate(time: number) {
      const elapsed = lastFrame ? Math.min(time - lastFrame, 50) : 0;
      lastFrame = time;
      const target = idleSpeed * direction + impulse;
      speed += (target - speed) * (1 - Math.exp(-elapsed / 110));
      impulse *= Math.exp(-elapsed / 210);
      angle = (angle + speed * elapsed / 1000) % 360;
      text!.style.transform = `rotate(${angle}deg)`;
      frame = requestAnimationFrame(rotate);
    }

    function updateMotion() {
      if (visible && !preference.matches) {
        if (frame === null) frame = requestAnimationFrame(rotate);
      } else if (frame !== null) {
        cancelAnimationFrame(frame);
        frame = null;
        lastFrame = 0;
        impulse = 0;
      }
    }

    function onScroll() {
      const now = performance.now();
      const y = window.scrollY;
      const delta = y - previousY;
      const elapsed = Math.max(16, Math.min(now - lastScroll, 50));
      previousY = y;
      lastScroll = now;
      if (frame === null || Math.abs(delta) < 0.5) return;
      direction = Math.sign(delta);
      impulse = Math.max(-220, Math.min(220, delta / elapsed * 95));
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      updateMotion();
    });
    observer.observe(root);
    window.addEventListener("scroll", onScroll, { passive: true });
    preference.addEventListener("change", updateMotion);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      preference.removeEventListener("change", updateMotion);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={badge} className={styles.badge} aria-hidden="true">
      <div ref={ring} className={styles.ring}>
        {letters.map((letter, index) => (
          <span key={index} className={styles.letter} style={{ "--letter-angle": `${index * 360 / letters.length}deg` } as CSSProperties}>
            {letter}
          </span>
        ))}
      </div>
      <Image src="/favior-intro-logo.webp" alt="" width={640} height={163} unoptimized className={styles.mark} />
    </div>
  );
}
