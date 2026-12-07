"use client";

import Image from "next/image";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./StorefrontIntro.module.css";

const EntranceContext = createContext({
  revealed: true,
  reportHeroReady: () => {},
});

export function useStorefrontEntrance() {
  return useContext(EntranceContext);
}

export function StorefrontIntro({ children }: { children: ReactNode }) {
  const ready = useRef(false);
  const counter = useRef<HTMLSpanElement>(null);
  const [revealed, setRevealed] = useState(false);
  const reportHeroReady = useCallback(() => { ready.current = true; }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const frame = requestAnimationFrame(() => setRevealed(true));
      return () => cancelAnimationFrame(frame);
    }

    const start = performance.now();
    let finishStart: number | undefined;
    let finishFrom = 0;
    let progress = 0;
    let frame: number;

    function tick(now: number) {
      const elapsed = now - start;
      if (finishStart === undefined && ((ready.current && elapsed >= 850) || elapsed >= 1650)) {
        finishStart = now;
        finishFrom = progress;
      }

      if (finishStart === undefined) {
        progress = Math.min(96, Math.floor(96 * (1 - (1 - Math.min(elapsed / 1650, 1)) ** 2)));
      } else {
        const fraction = Math.min((now - finishStart) / 220, 1);
        progress = Math.floor(finishFrom + (100 - finishFrom) * fraction);
      }

      if (counter.current) counter.current.textContent = String(progress).padStart(2, "0");
      if (progress === 100) setRevealed(true);
      else frame = requestAnimationFrame(tick);
    }

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <EntranceContext.Provider value={{ revealed, reportHeroReady }}>
      <div className={styles.curtain} data-reveal={revealed} aria-hidden="true">
        <span className={styles.frame} />
        <div className={styles.brand}>
          <Image
            src="/favior-intro-logo.webp"
            alt=""
            width={640}
            height={163}
            unoptimized
            loading="eager"
            className={styles.logo}
          />
        </div>
        <span className={styles.counter} ref={counter}>00</span>
      </div>
      {children}
    </EntranceContext.Provider>
  );
}
