import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import styles from "./GymEssentialsBanner.module.css";

export default function GymEssentialsBanner() {
  return (
    <section className={styles.banner} aria-labelledby="gym-essentials-heading">
      <div className={styles.copy}>
        <h2 id="gym-essentials-heading">Gym essentials</h2>
        <p>
          Pack your gear in the Heritage Duffle, mix your shake on the go, and
          keep a soft gym towel handy between sets.
        </p>
        <Link href="/collections" className={styles.shop}>
          Shop Now <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>
      <div className={styles.media}>
        <Image
          src="/favior-complete-gym-kit-hover.webp"
          alt="Favior Heritage Duffle, shaker bottle, and white gym towel"
          width={900}
          height={900}
          sizes="(min-width: 900px) 62vw, 100vw"
          className={styles.image}
        />
      </div>
    </section>
  );
}
