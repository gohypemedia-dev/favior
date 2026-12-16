import { RETURNS_LABEL, SHIPPING_LABEL } from "@/lib/storefront-labels";
import Image from "next/image";
import Link from "next/link";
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
            sizes="(max-width: 700px) 160px, 19vw"
            className={styles.logo}
          />
          <p>Elevated essentials,<br /> thoughtfully designed<br /> for Favior.</p>
        </div>

        <nav className={`${styles.column} ${styles.follow}`} aria-labelledby="footer-social-heading">
          <h2 id="footer-social-heading">Follow us</h2>
          <ul className={styles.social}>
            <li>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <rect x="2.5" y="2.5" width="19" height="19" rx="5.25" stroke="currentColor" strokeWidth="2" />
                  <circle cx="12" cy="12" r="4.25" stroke="currentColor" strokeWidth="2" />
                  <circle cx="17.7" cy="6.5" r="1.15" fill="currentColor" />
                </svg>
                Instagram
              </a>
            </li>
            <li>
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M14 22v-9h3l.5-3.5H14V7.25c0-1.05.3-1.75 1.8-1.75h1.9V2.36A24 24 0 0 0 14.95 2C12.04 2 10 3.78 10 7.05V9.5H7V13h3v9z" />
                </svg>
                Facebook
              </a>
            </li>
            <li>
              <a href="https://youtube.com" target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path fillRule="evenodd" d="M23 8.1a4 4 0 0 0-3-3.35C18.3 4.4 15.5 4.25 12 4.25s-6.3.15-8 .5a4 4 0 0 0-3 3.35 27 27 0 0 0 0 7.8 4 4 0 0 0 3 3.35c1.7.35 4.5.5 8 .5s6.3-.15 8-.5a4 4 0 0 0 3-3.35 27 27 0 0 0 0-7.8ZM10 8.5v7l6-3.5-6-3.5Z" />
                </svg>
                YouTube
              </a>
            </li>
          </ul>
        </nav>

        <nav className={`${styles.column} ${styles.support}`} aria-labelledby="footer-support-heading">
          <h2 id="footer-support-heading">Support</h2>
          <ul>
            <li><Link href="/shipping">{SHIPPING_LABEL}</Link></li>
            <li><Link href="/returns">{RETURNS_LABEL}</Link></li>
            <li><Link href="/faq">Frequently asked questions</Link></li>
            <li><Link href="/contact">Contact Us</Link></li>
          </ul>
        </nav>

        <nav className={`${styles.column} ${styles.company}`} aria-labelledby="footer-company-heading">
          <h2 id="footer-company-heading">Company</h2>
          <ul>
            <li><Link href="/story">Our story</Link></li>
            <li><Link href="/sustainability">Materials &amp; craft</Link></li>
            <li><Link href="/privacy-policy">Privacy policy</Link></li>
            <li><Link href="/terms-and-conditions">Terms &amp; conditions</Link></li>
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
        <p className={styles.credit}>Websites by: <strong>Go Hype Media</strong></p>
      </div>
    </footer>
  );
}
