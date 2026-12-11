import { groupShakerProducts, SHAKER_PRICE, SHAKER_PRODUCT_SLUG, SHAKER_TITLE } from "@/lib/shaker-product";
import { GYM_BAG_DESCRIPTION, GYM_BAG_TITLE, gymBagCardDetails } from "@/lib/gym-bag-product";
import { GYM_KIT_SLUG, GYM_TOWEL_SLUG, gymKitDetails, gymTowelDetails } from "@/lib/fitness-product-details";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import ProductCard, { Product } from "@/components/ProductCard";
import ProductSlider from "@/components/ProductSlider";
import CardGridSection from "@/components/CardGridSection";
import ShopByCategory from "@/components/ShopByCategory";
import AnnouncementBar from "@/components/AnnouncementBar";
import Navbar from "@/components/Navbar";
import HeroVideo from "@/components/HeroVideo";
import FaqSection from "@/components/FaqSection";
import CustomerReviewsSection from "@/components/CustomerReviewsSection";
import SiteFooter from "@/components/SiteFooter";
import { BuildYourKitSection } from "@/components/BuildYourKitSection";
import { db } from "@/lib/db";
import { formatINR } from "@/lib/format-price";
import { listActiveBanners } from "@/lib/server/controllers/banners.controller";
import intro from "./home-intro.module.css";
import promoBanner from "./promo-banner.module.css";

export const dynamic = 'force-dynamic';

/* ─────────────────────────────────────
   SVG Icon Helpers
───────────────────────────────────── */
const SearchIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={1.5}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
    />
  </svg>
);

const BagIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={1.5}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007Z"
    />
  </svg>
);

const UserIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={1.5}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z"
    />
  </svg>
);

const ArrowRightIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={1.5}
    style={{ width: 14, height: 14, display: "inline-block", marginLeft: 6 }}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3"
    />
  </svg>
);

/* ─────────────────────────────────────
   Page Component
───────────────────────────────────── */
export default function Home() {
  const banners = listActiveBanners("all");
  return (
    <div className={intro.home}>
      <AnnouncementBar />
      <Navbar />
      <Suspense fallback={<div className={`hero-main-container ${intro.heroPlaceholder}`} aria-hidden="true" />}>
        <HomeHero banners={banners} />
      </Suspense>
      <Suspense fallback={null}>
        <HomeContent banners={banners} />
      </Suspense>
    </div>
  );
}

type HomeBanners = ReturnType<typeof listActiveBanners>;

async function HomeHero({ banners }: { banners: HomeBanners }) {
  const activeBanners = await banners;
  return <HeroVideo banners={activeBanners.filter((banner) => banner.category === "hero" || banner.category === null)} />;
}

async function HomeContent({ banners }: { banners: HomeBanners }) {
  const [dbProducts, allActiveBanners] = await Promise.all([
    db.product
      .findMany({
        orderBy: { createdAt: "desc" },
        select: { id: true, slug: true, name: true, description: true, price: true, oldPrice: true, rating: true, reviewsCount: true, mainImage: true, quantity: true },
      })
      .catch((err) => {
        console.error("Home: Failed to fetch products:", err);
        return [];
      }),
    banners,
  ]);

  const allProducts = groupShakerProducts<Product>(dbProducts.map((p: any) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    desc: p.description,
    price: p.price?.toString().startsWith("₹")
      ? `RS. ${p.price.replace(/^₹/, "")}`
      : p.price?.toString().startsWith("RS.")
      ? p.price
      : `RS. ${p.price}`,
    originalPrice: p.oldPrice
      ? p.oldPrice.toString().startsWith("₹")
        ? `RS. ${p.oldPrice.replace(/^₹/, "")}`
        : p.oldPrice.toString().startsWith("RS.")
        ? p.oldPrice
        : `RS. ${p.oldPrice}`
      : undefined,
    rating: p.rating,
    reviews: parseInt(p.reviewsCount, 10) || 0,
    img: p.mainImage,
    gallery: [p.mainImage],
    quantity: typeof p.quantity === "number" ? p.quantity : 100,
    inStock: typeof p.quantity === "number" ? p.quantity > 0 : true,
  }))).map((product) => product.slug === GYM_KIT_SLUG ? { ...product, ...gymKitDetails.card } : product);

  const duffleProductCard = allProducts.find((p) => p.slug === "favior-heritage-gym-duffle-bag-35l")
    ?? allProducts.find((p) => p.slug === "favior-heritage-gym-duffle-bag");
  const duffle = duffleProductCard && { ...duffleProductCard, ...gymBagCardDetails };
  const shaker = allProducts.find((p) => p.slug === SHAKER_PRODUCT_SLUG);
  const shakerPreview = {
    name: SHAKER_TITLE,
    price: formatINR(SHAKER_PRICE),
    href: shaker?.href ?? `/products/${SHAKER_PRODUCT_SLUG}`,
  };
  const comboKit = allProducts.find((p) => p.slug === GYM_KIT_SLUG);
  const towelProductCard = allProducts.find((p) => p.slug === GYM_TOWEL_SLUG);
  const towel = towelProductCard && { ...towelProductCard, ...gymTowelDetails.card };

  const hoverImages: Partial<Record<string, string>> = {
    [SHAKER_PRODUCT_SLUG]: "/favior-shaker-hover.webp",
    "favior-heritage-gym-duffle-bag": "/favior-duffle-hover.webp",
    "favior-heritage-gym-duffle-bag-35l": "/favior-duffle-hover.webp",
    "favior-luxury-gym-towel": "/favior-towel-hover.webp",
    "favior-complete-gym-kit": "/favior-complete-gym-kit-hover.webp",
  };
  const products = [shaker, duffle, towel, comboKit]
    .filter((product): product is Product => product !== undefined)
    .map((product) => ({ ...product, hoverImage: hoverImages[product.slug ?? ""] }));

  const curateItems = allProducts.slice(4, 8);

  // DB-driven images for split sections — find by slug
  const duffleProduct = dbProducts.find((p: any) => p.slug === "favior-heritage-gym-duffle-bag");
  const shakerProduct = dbProducts.find((p: any) => p.slug === "favior-pro-series-shaker-stealth-black");
  const comboProduct = dbProducts.find((p: any) => p.slug === "favior-complete-gym-kit");
  const duffleImg: string = duffleProduct?.mainImage ?? "";
  const shakerImg: string = shakerProduct?.mainImage ?? "";

  // Dynamic Split Banners & Build Your Kit Banner from DB
  const duffleBanner = allActiveBanners.find((b: any) => b.category === "split_duffle") || {
    title: "Built for the gym. Crafted for travel",
    alt: GYM_BAG_TITLE,
    caption: GYM_BAG_DESCRIPTION,
    src: duffleImg || "/favior_heritage_duffle_bag.jpg",
    cta: "Shop Duffle Bag",
    linkUrl: "/all-products",
    isActive: true,
  };

  const kitBanner = allActiveBanners.find((b: any) => b.category === "build_your_kit") || {
    title: "Build Your Kit",
    alt: "Favior gym kit with a duffle bag, shaker and towel",
    caption: null,
    src: "/favior_combo_pack_banner.jpg",
    images: [
      duffleImg || "/favior_heritage_duffle_bag.jpg",
      shakerImg || "/favior_pro_shaker_black.jpg",
      "/favior_luxury_towel.jpg",
    ],
    cta: "Buy Now",
    linkUrl: "/products/favior-complete-gym-kit",
    isActive: true,
  };

  const kitCaption = kitBanner.caption?.trim() ===
    "Customize your personal athlete bundle with premium shaker, duffle, and towel."
    ? null
    : kitBanner.caption;

  // Build Your Kit — 4 newest product images from DB
  const kitImages = dbProducts.slice(0, 4).map((p: any) => ({ img: p.mainImage as string, name: p.name as string, slug: p.slug as string }));

  return (
    <>
      <ShopByCategory
        topMarquee="FAVIOR PREMIUM GYM SHAKER • EVERYDAY FITNESS • PROTEIN MIXING • HYDRATION"
        bottomMarquee="SLEEK DESIGN • EASY TO CARRY • GYM, SPORTS AND TRAVEL"
        duffleHref={`/products/${duffle?.slug ?? "favior-heritage-gym-duffle-bag-35l"}`}
      />

      {/* ── Featured Products Grid ── */}
      <CardGridSection
        title="Bestsellers"
        products={products.slice(0, 4)}
        viewAllHref="/all-products"
      />






      {/* ── Full-Width Banner 1: Built for the gym (Duffle Bag) ── */}
      {duffleBanner.isActive && (
      <section className={promoBanner.banner}>
        <div className={`${promoBanner.media} ${promoBanner.duffleMedia}`}>
          <Image
            src="/duffle-hero-gym.webp"
            alt={GYM_BAG_TITLE}
            fill
            unoptimized
            priority
            sizes="100vw"
            className={promoBanner.image}
          />
          <Link
            href={`/products/${duffle?.slug ?? "favior-heritage-gym-duffle-bag-35l"}`}
            className={`${promoBanner.productHotspot} ${promoBanner.duffleHotspot}`}
          >
            <span className={promoBanner.productPreview}>
              <strong>{GYM_BAG_TITLE}</strong>
              <span className={promoBanner.productPrice}>{gymBagCardDetails.price}</span>
              <span className={promoBanner.productDetails}>{GYM_BAG_DESCRIPTION}</span>
            </span>
          </Link>
        </div>
        <Link
          href={`/products/${duffle?.slug ?? "favior-heritage-gym-duffle-bag-35l"}`}
          aria-label={`Shop ${GYM_BAG_TITLE}`}
          className={`${promoBanner.link} ${promoBanner.duffleLink}`}
        >
          <div
            style={{
              maxWidth: "460px",
              textAlign: "center",
            }}
          >
            <h2
              style={{
                fontSize: "clamp(2.25rem, 4.4vw, 3.6rem)",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "-0.02em",
                lineHeight: 1.02,
                color: "#ffffff",
                margin: "0 0 12px 0",
                WebkitFontSmoothing: "antialiased",
              }}
            >
              BUILT FOR
              <br />
              THE GYM
            </h2>
            <p
              style={{
                fontSize: "clamp(0.95rem, 1.35vw, 1.15rem)",
                fontWeight: 400,
                color: "rgba(255, 255, 255, 0.92)",
                lineHeight: 1.4,
                margin: "0 0 24px 0",
                WebkitFontSmoothing: "antialiased",
              }}
            >
              Practical storage for gym, sports and short trips.
            </p>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                backgroundColor: "#ffffff",
                color: "#111111",
                padding: "14px 28px",
                fontSize: "12px",
                fontWeight: 800,
                textTransform: "uppercase",
                letterSpacing: "0.12em",
                borderRadius: "4px",
                boxShadow: "0 4px 16px rgba(0,0,0,0.3)",
              }}
            >
              SHOP DUFFLE BAG →
            </span>
          </div>
        </Link>
      </section>
      )}

      {/* ── Build Your Kit: Interactive 3-Card Essentials Builder ── */}
      {kitBanner.isActive && (
        <BuildYourKitSection
          items={allProducts.map((p) => ({
            id: p.id,
            slug: p.slug || p.id,
            name: p.name,
            tagline: p.desc || "Built for daily training.",
            price: p.price,
            image: p.img || "/favior_pro_shaker_black.jpg",
            hoverImage: hoverImages[p.slug ?? ""],
            quantity: p.quantity,
          }))}
        />
      )}

      {/* ── Full-Width Banner 2: Shaker Hero Banner (120vh) ── */}
      <section className={promoBanner.banner}>
        <div className={promoBanner.media}>
          <Image
            src="/shaker-hero-gym.webp"
            alt="FAVIOR Premium Gym Shaker on a workout bench"
            fill
            unoptimized
            sizes="100vw"
            className={promoBanner.image}
          />
          <Link href={shakerPreview.href} className={`${promoBanner.productHotspot} ${promoBanner.shakerHotspot}`}>
            <span className={promoBanner.productPreview}>
              <strong>{shakerPreview.name}</strong>
              {shakerPreview.price && <span className={promoBanner.productPrice}>{shakerPreview.price}</span>}
              <span className={promoBanner.productDetails}>For protein shakes and everyday hydration.</span>
            </span>
          </Link>
        </div>
        <Link
          href={shakerPreview.href}
          aria-label={`Shop ${SHAKER_TITLE}`}
          className={promoBanner.link}
        >
          <div style={{ maxWidth: "480px", textAlign: "center" }}>
            <h2
              style={{
                fontSize: "clamp(2.25rem, 4.4vw, 3.6rem)",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "-0.02em",
                lineHeight: 1.02,
                color: "#ffffff",
                margin: "0 0 12px 0",
                WebkitFontSmoothing: "antialiased",
              }}
            >
              NEVER MISS
              <br />
              A REP
            </h2>
            <p
              style={{
                fontSize: "clamp(0.95rem, 1.35vw, 1.15rem)",
                fontWeight: 400,
                color: "rgba(255, 255, 255, 0.92)",
                lineHeight: 1.4,
                margin: "0 0 24px 0",
                WebkitFontSmoothing: "antialiased",
              }}
            >
              A stylish, portable shaker for everyday fitness.
            </p>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                backgroundColor: "#ffffff",
                color: "#111111",
                padding: "14px 28px",
                fontSize: "12px",
                fontWeight: 800,
                textTransform: "uppercase",
                letterSpacing: "0.12em",
                borderRadius: "4px",
                boxShadow: "0 4px 16px rgba(0,0,0,0.3)",
              }}
            >
              SHOP SHAKERS →
            </span>
          </div>
        </Link>
      </section>






      {/* ── FAQ Section ── */}
      <FaqSection />
      <Suspense>
        <CustomerReviewsSection />
      </Suspense>

      {/* ── Footer ── */}
      <SiteFooter showNewsletter />
    </>
  );
}
