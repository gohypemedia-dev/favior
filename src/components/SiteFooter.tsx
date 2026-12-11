import Image from "next/image";
import Link from "next/link";
import { Camera, Play } from "lucide-react";
import Model3D from "./Model3D";
import NewsletterSection from "./NewsletterSection";
import styles from "./SiteFooter.module.css";

export default function SiteFooter({ showNewsletter = false }: { showNewsletter?: boolean }) {
  return (
    <footer className={styles.footer}>
      {showNewsletter && <NewsletterSection />}

      <div className={styles.grid}>
        <div className={styles.brand}>
          <Image
            src="/FAVIOR BLACK LOGO.png"
            alt="Favior"
            width={3914}
            height={994}
            sizes="(max-width: 700px) 220px, 19vw"
            className={styles.logo}
          />
          <p>Elevated essentials,<br /> thoughtfully designed<br /> for Favior.</p>
        </div>

        <nav className={styles.column} aria-labelledby="footer-social-heading">
          <h2 id="footer-social-heading">Follow us</h2>
          <ul className={styles.social}>
            <li><a href="https://instagram.com" target="_blank" rel="noopener noreferrer"><Camera aria-hidden="true" />Instagram</a></li>
            <li><a href="https://facebook.com" target="_blank" rel="noopener noreferrer"><span className={styles.facebook} aria-hidden="true">f</span>Facebook</a></li>
            <li><a href="https://youtube.com" target="_blank" rel="noopener noreferrer"><span className={styles.youtube} aria-hidden="true"><Play size={12} fill="currentColor" /></span>YouTube</a></li>
          </ul>
        </nav>

        <nav className={styles.column} aria-labelledby="footer-support-heading">
          <h2 id="footer-support-heading">Support</h2>
          <ul>
            <li><Link href="/shipping">Shipping &amp; Delivery</Link></li>
            <li><Link href="/returns">Exchange &amp; Returns</Link></li>
            <li><Link href="/faq">Frequently Asked Questions</Link></li>
            <li><Link href="/contact">Contact Us</Link></li>
          </ul>
        </nav>

        <nav className={styles.column} aria-labelledby="footer-company-heading">
          <h2 id="footer-company-heading">Company</h2>
          <ul>
            <li><Link href="/story">Our Story</Link></li>
            <li><Link href="/sustainability">Materials &amp; Craft</Link></li>
            <li><Link href="/privacy-policy">Privacy Policy</Link></li>
            <li><Link href="/terms-and-conditions">Terms &amp; Conditions</Link></li>
          </ul>
        </nav>

        <div className={styles.bag}>
          <Model3D
            src="/3d model/Untitled.glb"
            alt="Favior shopping bag 3D model"
            loading="lazy"
          />
        </div>
      </div>

      <div className={styles.bottom}>
        <p>&copy; 2026 Favior. All rights reserved.</p>
        <p>Modern utility &middot; Made for Favior</p>
        <p className={styles.credit}>websites by: <strong>Go Hype Media</strong></p>
      </div>
    </footer>
  );
}
