"use client";

import { useId, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion, useInView } from "framer-motion";
import styles from "./ShakerBanner.module.css";

export default function ShakerBanner({ href, name, price }: { href: string; name: string; price: string }) {
  const copy = useRef<HTMLDivElement>(null);
  const media = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const copyInView = useInView(copy, { amount: 0.2, once: true });
  const mediaInView = useInView(media, { once: true });
  const [imageLoaded, setImageLoaded] = useState(false);
  const [useFallbackImage, setUseFallbackImage] = useState(false);
  const revealImage = mediaInView && imageLoaded;

  return (
    <section className={styles.banner} aria-labelledby={titleId}>
      <div ref={copy} className={styles.copy}>
        <motion.div
          className={styles.copyReveal}
          initial={{ y: 26, opacity: 0.55 }}
          animate={copyInView ? { y: 0, opacity: 1 } : undefined}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className={styles.product}>{name}</p>
          <h2 id={titleId}>Never miss a rep</h2>
          <p className={styles.description}>
            A portable gym shaker for protein shakes and everyday hydration.
          </p>
          <div className={styles.actions}>
            <Link href={href} className={styles.shop}>
              Shop Shakers <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <span className={styles.price}>{price}</span>
          </div>
        </motion.div>
      </div>
      <div ref={media} className={styles.media}>
        <Link href={href} className={styles.imageLink} aria-label={`Shop ${name}`}>
          <motion.div
            className={styles.imageFrame}
            initial={{ clipPath: "inset(0% 0% 0% 100%)" }}
            animate={revealImage ? { clipPath: "inset(0% 0% 0% 0%)" } : undefined}
            transition={{ duration: 1.15, ease: [0.4, 0, 0.2, 1] }}
          >
            <Image
              src={useFallbackImage ? "/shaker-hero-banner.jpg" : "/shaker-hero-gym.webp"}
              alt="FAVIOR Premium Gym Shaker on a workout bench"
              fill
              unoptimized
              loading="eager"
              fetchPriority="low"
              sizes="(min-width: 768px) 50vw, 100vw"
              className={styles.image}
              onLoad={() => setImageLoaded(true)}
              onError={() => {
                if (useFallbackImage) setImageLoaded(true);
                else setUseFallbackImage(true);
              }}
            />
          </motion.div>
        </Link>
      </div>
    </section>
  );
}
