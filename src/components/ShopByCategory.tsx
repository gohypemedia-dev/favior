import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import headingStyles from "./ProductSectionHeading.module.css";
import styles from "./ShopByCategory.module.css";

function Marquee({ text, edge }: { text: string; edge: "top" | "bottom" }) {
  const placement = edge === "top" ? `${styles.topStrip} border-b` : "relative border-t";
  const animation = edge === "top" ? "animate-marquee-left" : "animate-marquee-right";

  return (
    <div className={`flex select-none items-center overflow-hidden border-zinc-800 bg-black py-6 text-white shadow-md sm:py-7 ${placement}`}>
      <div className={`${animation} whitespace-nowrap py-2.5 text-xs leading-relaxed font-bold tracking-[0.25em] uppercase motion-reduce:[animation:none] motion-reduce:whitespace-normal motion-reduce:w-auto!`}>
        {[0, 1, 2, 3].map((copy) => (
          <span key={copy} aria-hidden={copy > 0} className="px-4 motion-reduce:aria-hidden:hidden">
            {text} <span aria-hidden="true">&nbsp;•&nbsp;</span>
          </span>
        ))}
      </div>
    </div>
  );
}

export default function ShopByCategory({
  topMarquee,
  bottomMarquee,
  duffleHref,
}: {
  topMarquee: string;
  bottomMarquee: string;
  duffleHref: string;
}) {
  const categories = [
    { name: "Shaker Bottles", href: "/shakers", image: "/favior_pro_shaker_black.jpg" },
    { name: "Duffle Bags", href: duffleHref, image: "/favior_heritage_duffle_bag.jpg" },
    { name: "Gym Towels", href: "/products/favior-luxury-gym-towel", image: "/favior_luxury_towel.jpg" },
    { name: "Gym Kits", href: "/bundles", image: "/favior_complete_gym_kit.jpg" },
  ];

  return (
    <section
      id="section-3d-model"
      aria-labelledby="shop-by-category-title"
      className={`${styles.section} scroll-mt-14 sm:scroll-mt-16`}
    >
      <Marquee text={topMarquee} edge="top" />
      <div>
        <div className={styles.container}>
          <h2 id="shop-by-category-title" className={`${headingStyles.heading} ${styles.heading}`}>
            Shop Gym Essentials
          </h2>
          <ul className={styles.grid}>
            {categories.map(({ name, href, image }) => (
              <li key={href}>
                <Link href={href} className={styles.card}>
                  <div className={styles.media}>
                    <Image
                      src={image}
                      alt=""
                      fill
                      sizes="(min-width: 1600px) 345px, (min-width: 900px) 25vw, 50vw"
                      className={styles.image}
                    />
                  </div>
                  <div className={styles.caption}>
                    <span>{name}</span>
                    <span className={styles.arrow} aria-hidden="true">
                      <ArrowUpRight size={17} strokeWidth={1.6} />
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <Marquee text={bottomMarquee} edge="bottom" />
    </section>
  );
}
