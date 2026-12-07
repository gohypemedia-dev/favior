"use client";

import Image from "next/image";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import styles from "./StorefrontIntro.module.css";

const EntranceContext = createContext({
  revealed: true,
  reportHeroReady: () => {},
});

export function useStorefrontEntrance() {
  return useContext(EntranceContext);
}

export function StorefrontIntro({ children }: { children: ReactNode }) {
  const [heroReady, setHeroReady] = useState(false);
  const [minimumElapsed, setMinimumElapsed] = useState(false);
  const [deadlineElapsed, setDeadlineElapsed] = useState(false);
  const revealed = deadlineElapsed || (heroReady && minimumElapsed);

  useEffect(() => {
    const minimum = window.setTimeout(() => setMinimumElapsed(true), 780);
    const deadline = window.setTimeout(() => setDeadlineElapsed(true), 1480);
    return () => {
      window.clearTimeout(minimum);
      window.clearTimeout(deadline);
    };
  }, []);

  return (
    <EntranceContext.Provider value={{ revealed, reportHeroReady: () => setHeroReady(true) }}>
      <div className={styles.curtain} data-reveal={revealed} aria-hidden="true">
        <div className={styles.portal}>
          <Image
            src="/favior-hero-black-768.webp"
            alt=""
            fill
            unoptimized
            loading="eager"
            className={styles.preview}
          />
        </div>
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
          <span className={styles.track}><span className={styles.fill} /></span>
        </div>
      </div>
      {children}
    </EntranceContext.Provider>
  );
}
