import { groupShakerProducts, SHAKER_PRODUCT_SLUG } from "@/lib/shaker-product";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import ProductCard, { Product } from "@/components/ProductCard";
import ProductSlider from "@/components/ProductSlider";
import CardGridSection from "@/components/CardGridSection";
import Model3DSection from "@/components/Model3DSection";
import AnnouncementBar from "@/components/AnnouncementBar";
import Navbar from "@/components/Navbar";
import HeroVideo from "@/components/HeroVideo";
import FaqSection from "@/components/FaqSection";
import SiteFooter from "@/components/SiteFooter";
import { BuildYourKitSection } from "@/components/BuildYourKitSection";
import { StorefrontIntro } from "@/components/StorefrontIntro";
import { db } from "@/lib/db";
import { listActiveBanners } from "@/lib/server/controllers/banners.controller";
import { get3DShakerData, DEFAULT_3D_SHAKER_DATA } from "@/lib/server/controllers/three-d-shaker.controller";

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
  return (
    <StorefrontIntro>
      <AnnouncementBar />
      <Navbar />
      <Suspense fallback={<div className="min-h-[70svh] bg-zinc-50" role="status"><span className="sr-only">Loading the Favior storefront</span></div>}>
        <HomeContent />
      </Suspense>
    </StorefrontIntro>
  );
}

async function HomeContent() {
  const [dbProducts, shakerBanner, allActiveBanners] = await Promise.all([
    db.product
      .findMany({
        orderBy: { createdAt: "desc" },
        select: { id: true, slug: true, name: true, description: true, price: true, oldPrice: true, rating: true, reviewsCount: true, mainImage: true, quantity: true },
      })
      .catch((err) => {
        console.error("Home: Failed to fetch products:", err);
        return [];
      }),
    get3DShakerData().catch((err) => {
      console.error("Home: Failed to fetch 3D shaker data:", err);
      return DEFAULT_3D_SHAKER_DATA;
    }),
    listActiveBanners("all"),
  ]);
  const activeBanners = allActiveBanners.filter((banner) => banner.category === "hero" || banner.category === null);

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
  })));

  const duffle = allProducts.find((p) => p.slug === "favior-heritage-gym-duffle-bag-35l")
    ?? allProducts.find((p) => p.slug === "favior-heritage-gym-duffle-bag");
  const shaker = allProducts.find((p) => p.slug === SHAKER_PRODUCT_SLUG);
  const comboKit = allProducts.find((p) => p.slug === "favior-complete-gym-kit");
  const towel = allProducts.find((p) => p.slug === "favior-luxury-gym-towel");

  const products = [
    shaker,
    duffle,
    towel,
    comboKit,
  ].filter((product): product is Product => product !== undefined);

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
    alt: "Favior Heritage Gym Duffle Bag",
    caption:
      "The Favior Heritage Gym Duffle Bag delivers 35L of premium capacity. Constructed with heavy-duty water-resistant ballistic canvas, full-grain leather accents, brushed antique brass hardware, and a dedicated ventilated shoe compartment.",
    src: duffleImg || "/favior_heritage_duffle_bag.jpg",
    cta: "Shop Duffle Bag",
    linkUrl: "/all-products",
    isActive: true,
  };

  const shakerSplitBanner = allActiveBanners.find((b: any) => b.category === "split_shaker") || {
    title: "Never miss a rep. Never miss a sip",
    alt: "Favior Phantom Shaker Bottle",
    caption:
      "Crafted from shatterproof, BPA-free smoke Tritan with an integrated cyclone turbine mixing wheel. The Favior Pro Series Shaker delivers instantaneous, silky-smooth blending with a 100% leak-proof snap lock.",
    src: shakerImg || "/favior_pro_shaker_black.jpg",
    cta: "Shop Shakers",
    linkUrl: "/shakers",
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
      {/* ── Hero Video Section ── */}
      <HeroVideo banners={activeBanners} />

      {/* ── 3D Interactive Model Section ── */}
      <div id="section-3d-model" className="scroll-mt-14 sm:scroll-mt-16">
        <Model3DSection data={shakerBanner} />
      </div>

      {/* ── Featured Products Grid ── */}
      <CardGridSection
        title="Bestsellers"
        products={products.slice(0, 4)}
        viewAllHref="/all-products"
      />






      {/* ── Full-Width Banner 1: Built for the gym (Duffle Bag) ── */}
      {duffleBanner.isActive && (
      <section
        style={{
          position: "relative",
          width: "100%",
          height: "120vh",
          overflow: "hidden",
          backgroundColor: "#050505",
        }}
      >
        <Image
          src="/duffle-hero-banner.jpg"
          alt={duffleBanner.alt || "Built for the gym - Favior Heritage Duffle Bag"}
          fill
          unoptimized
          priority
          sizes="100vw"
          style={{
            objectFit: "cover",
            objectPosition: "center",
          }}
        />
        <Link
          href="/products/favior-heritage-gym-duffle-bag-35l"
          aria-label="Shop Favior Heritage Gym Duffle Bag"
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            padding: "clamp(48px, 6vw, 80px)",
            textDecoration: "none",
            boxSizing: "border-box",
          }}
        >
          <div
            style={{
              maxWidth: "460px",
              textAlign: "left",
            }}
          >
            <h2
              style={{
                fontSize: "clamp(2.25rem, 4.4vw, 3.6rem)",
                fontWeight: 900,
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
              Rugged. Roomy. Travel-ready.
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

      {/* ── Split 2: Never miss a rep (Shaker Bottle) ── */}
      {shakerSplitBanner.isActive && (shakerSplitBanner.src || shakerImg) && (
      <section className="split-section">
        <div className="split-content" style={{ background: "var(--bg-cream)" }}>
          <h2 className="serif" style={{ color: "var(--text-dark)" }}>
            {shakerSplitBanner.title.includes(".") ? (
              <>
                {shakerSplitBanner.title.split(".")[0]}.{" "}
                <em>{shakerSplitBanner.title.split(".").slice(1).join(".").trim()}</em>
              </>
            ) : (
              shakerSplitBanner.title
            )}
          </h2>
          {shakerSplitBanner.caption && <p>{shakerSplitBanner.caption}</p>}
          <Link href={shakerSplitBanner.linkUrl || "/shakers"} className="btn btn-dark" style={{ alignSelf: "flex-start" }}>
            {shakerSplitBanner.cta || "Shop Shakers"}
          </Link>
        </div>
        <div
          style={{
            backgroundColor: "#ffffff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "100%",
            height: "100%",
            minHeight: "480px",
            padding: "36px",
          }}
        >
          <Image
            src={shakerSplitBanner.src || shakerImg}
            alt={shakerSplitBanner.alt || shakerSplitBanner.title}
            width={800}
            height={600}
            sizes="(max-width: 767px) 100vw, 50vw"
            style={{
              width: "100%",
              height: "100%",
              maxHeight: "480px",
              objectFit: "contain",
            }}
          />
        </div>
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
            quantity: p.quantity,
          }))}
        />
      )}

      {/* ── Full-Width Banner 2: Shaker Hero Banner (120vh) ── */}
      <section
        style={{
          position: "relative",
          width: "100%",
          height: "120vh",
          overflow: "hidden",
          backgroundColor: "#050505",
        }}
      >
        <Image
          src="/shaker-hero-banner.jpg"
          alt="Favior Phantom Shaker - Never Miss A Rep"
          fill
          unoptimized
          sizes="100vw"
          style={{
            objectFit: "cover",
            objectPosition: "center",
          }}
        />
        <Link
          href="/products/favior-pro-series-shaker-stealth-black"
          aria-label="Shop Favior Phantom Shaker"
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-start",
            padding: "clamp(48px, 6vw, 80px)",
            textDecoration: "none",
            boxSizing: "border-box",
          }}
        >
          <div style={{ maxWidth: "480px", textAlign: "left" }}>
            <h2
              style={{
                fontSize: "clamp(2.25rem, 4.4vw, 3.6rem)",
                fontWeight: 900,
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
              Leak-proof. Built for daily training.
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

      {/* ── Footer ── */}
      <SiteFooter />
    </>
  );
}
