"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import styles from "./login-showcase.module.css";

const products = [
  { src: "/favior_pro_shaker_black.jpg", name: "Favior shaker bottle" },
  { src: "/favior_heritage_duffle_bag.jpg", name: "Favior Heritage Duffle" },
  { src: "/favior_luxury_towel.jpg", name: "Favior gym towel" },
];

export default function LoginProductShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const showingCollection = activeIndex === products.length;

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timer = window.setInterval(() => {
      if (!motion.matches) {
        setActiveIndex((index) => (index + 1) % (products.length + 1));
      }
    }, 4000);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className={styles.showcase} data-collection={showingCollection} aria-label="Explore Favior products">
      <div className={styles.stage}>
        {products.map(({ src, name }, index) => (
          <div key={src} className={styles.slide} data-active={index === activeIndex}>
            <Image src={src} alt={name} fill sizes="(min-width: 1024px) 46vw, 90vw" className={styles.image} />
          </div>
        ))}
        <div className={`${styles.slide} ${styles.collectionSlide}`} data-active={showingCollection}>
          <div className={styles.collectionImages}>
            {products.map(({ src, name }) => (
              <div key={src} className={styles.collectionImage}>
                <Image src={src} alt={name} fill sizes="(min-width: 1024px) 14rem, 30vw" className={styles.image} />
              </div>
            ))}
          </div>
        </div>
      </div>
      <Link href="/" className={`${styles.button} ${styles.explore}`}>
        Explore <ArrowUpRight size={16} aria-hidden="true" />
      </Link>
      <Link href="/collections" className={`${styles.button} ${styles.viewMore}`}>
        View Many More <ArrowUpRight size={16} aria-hidden="true" />
      </Link>
    </section>
  );
}
