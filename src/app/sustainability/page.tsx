import Image from "next/image";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";
import { db } from "@/lib/db";
import styles from "./sustainability.module.css";

export const dynamic = "force-dynamic";

export default async function MaterialsCraftPage() {
  const dbProducts = await db.product.findMany({
    take: 3,
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, mainImage: true },
  });

  const detailProducts = [dbProducts[1], dbProducts[2]]
    .map((product) => (product?.mainImage ? product : dbProducts[0]))
    .filter((product) => Boolean(product?.mainImage));

  return (
    <div className={styles.page}>
      {/* Navigation */}
      <Navbar />

      <main className={styles.main}>
        {/* Hero Section */}
        <section className={styles.hero} aria-labelledby="materials-craft-heading">
          <Image
            src="/favior_combo_pack_banner.jpg"
            alt="Favior Heritage Duffle, shaker bottle with mixing wheel, and white gym towel"
            width={2560}
            height={900}
            sizes="(min-width: 1440px) 1440px, 100vw"
            fetchPriority="high"
            loading="eager"
            className={styles.heroImage}
          />
          <div className={styles.heroCopy}>
            <span className={styles.eyebrow}>
              Materials &amp; Craft
            </span>
            <h1 id="materials-craft-heading" className={styles.heroTitle}>
              Built for daily training
            </h1>
            <p className={styles.heroIntro}>
              A BPA-free Tritan shaker with a mixing wheel, a Heritage Duffle
              with zippered storage, and a gym towel with a soft looped surface.
              Each detail serves a purpose, from packing your kit to wiping down
              between sets.
            </p>
          </div>
        </section>

        {/* The Details Section */}
        <section className={styles.details}>
          <div className={styles.detailsGrid}>
            
            {/* Text Box */}
            <div className={styles.detailsCopy}>
              <h2 className={styles.sectionTitle}>
                Uncompromising Quality
              </h2>
              <div className={styles.featureList}>
                <div>
                  <h3 className={styles.featureTitle}>
                    Premium Stainless Steel
                  </h3>
                  <p className={styles.featureBody}>
                    Our shakers are forged from 18/8 food-grade stainless steel. This double-wall vacuum insulation not only keeps your supplements perfectly chilled for up to 24 hours but also ensures zero odor retention and maximum durability against drops.
                  </p>
                </div>
                <div>
                  <h3 className={styles.featureTitle}>
                    Heavy-Duty Elasticity
                  </h3>
                  <p className={styles.featureBody}>
                    Our wrist wraps and lifting straps utilize a proprietary blend of heavy-duty cotton and industrial-grade elastic. Reinforced with double-stitched seams, they provide unbreakable support during your heaviest PR attempts.
                  </p>
                </div>
                <div>
                  <h3 className={styles.featureTitle}>
                    Precision Manufacturing
                  </h3>
                  <p className={styles.featureBody}>
                    Every Favior product undergoes rigorous stress testing. From the leak-proof seals on our lids to the velcro longevity on our wraps, we examine every micro-detail before it reaches your gym bag.
                  </p>
                </div>
              </div>
            </div>

            {detailProducts.length > 0 && (
              <div className={styles.gallery}>
                {detailProducts.map((product, index) => (
                  <div key={index} className={styles.photo}>
                    <Image
                      src={product.mainImage}
                      alt={product.name}
                      fill
                      sizes="(min-width: 960px) 24vw, 46vw"
                      className={styles.productImage}
                    />
                  </div>
                ))}
              </div>
            )}

          </div>
        </section>

        {/* Sustainability Banner */}
        <section className={styles.commitment}>
          <div className={styles.commitmentCopy}>
            <div className={styles.commitmentIcon} aria-hidden="true">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 0 0 8.716-6.747M12 21a9.004 9.004 0 0 1-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 0 1 7.843 4.582M12 3a8.997 8.997 0 0 0-7.843 4.582m15.686 0A11.953 11.953 0 0 1 12 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0 1 21 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0 1 12 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 0 1 3 12c0-1.605.42-3.113 1.157-4.418" />
              </svg>
            </div>
            <h2 className={styles.sectionTitle}>
              Built to Last. Built to Lessen.
            </h2>
            <p className={styles.commitmentBody}>
              The most sustainable product is the one you don&apos;t have to replace. By engineering gear that survives years of heavy use, we&apos;re reducing the cycle of disposable plastic and cheap accessories ending up in landfills. Quality is our commitment to you and the environment.
            </p>
          </div>
        </section>

      </main>

      <SiteFooter />
    </div>
  );
}
