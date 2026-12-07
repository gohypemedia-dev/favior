import type { Metadata } from "next";
import { cache } from "react";
import AnnouncementBar from "@/components/AnnouncementBar";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";
import FaqSection from "@/components/FaqSection";
import { ProductPage } from "@/components/product/ProductPage";
import type { ProductDetail } from "@/components/product/productData";
import { formatShakerPrice, SHAKER_PRODUCT_SLUG } from "@/lib/shaker-product";
import { get3DShakerData } from "@/lib/server/controllers/three-d-shaker.controller";

export const dynamic = "force-dynamic";

const loadShaker = cache(get3DShakerData);

export async function generateMetadata(): Promise<Metadata> {
  const shaker = await loadShaker();
  return {
    title: `${shaker.title} | Favior`,
    description: shaker.description,
  };
}

export default async function ShakerProductPage({
  searchParams,
}: {
  searchParams: Promise<{ size?: string | string[] }>;
}) {
  const [shaker, { size }] = await Promise.all([loadShaker(), searchParams]);
  const selectedSize = shaker.variants.find((variant) => variant.name === size)?.name ??
    shaker.variants[0].name;
  const product: ProductDetail = {
    slug: SHAKER_PRODUCT_SLUG,
    title: shaker.title,
    editLabel: shaker.subtitle,
    description: shaker.description,
    detailsBody: shaker.description,
    specifications: shaker.features,
    price: formatShakerPrice(shaker.variants[0].price),
    originalPrice: "",
    sold: "",
    rating: "0",
    reviewsCount: "0",
    shippingNotice: "Shipping and payment details are available at checkout.",
    careNotes: ["Rinse the bottle, lid and mixing insert after use.", "Let all parts air-dry before storing."],
    shippingNotes: ["Delivery charges are shown before you place your order.", "Favior currently offers Cash on Delivery."],
    colors: [
      { name: "Stealth Black", value: "#111111" },
      { name: "Desert Nude", value: "#D2B48C" },
    ],
    colorName: "Stealth Black",
    gallery: [{ src: shaker.fallbackImage, alt: shaker.title }],
    sizes: shaker.variants.map((variant) => variant.name),
    breadcrumb: [],
    deliveryPerks: [],
    completeLook: [],
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-zinc-950">
      <AnnouncementBar />
      <Navbar />
      <div className="pt-20 sm:pt-24 flex-1 flex flex-col">
        <ProductPage key={selectedSize} product={product} shaker={{ variants: shaker.variants, initialSize: selectedSize }} />
      </div>
      <FaqSection />
      <SiteFooter />
    </div>
  );
}
