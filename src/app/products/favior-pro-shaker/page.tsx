import type { Metadata } from "next";
import { cache } from "react";
import AnnouncementBar from "@/components/AnnouncementBar";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";
import FaqSection from "@/components/FaqSection";
import { ProductPage } from "@/components/product/ProductPage";
import type { ProductDetail } from "@/components/product/productData";
import {
  formatShakerPrice,
  SHAKER_DESCRIPTION,
  SHAKER_DETAILS,
  SHAKER_FEATURES,
  SHAKER_PRICE,
  SHAKER_PRODUCT_SLUG,
  SHAKER_TITLE,
} from "@/lib/shaker-product";
import { get3DShakerData } from "@/lib/server/controllers/three-d-shaker.controller";

export const dynamic = "force-dynamic";

const loadShaker = cache(get3DShakerData);

export const metadata: Metadata = {
  title: SHAKER_TITLE,
  description: SHAKER_DESCRIPTION,
};

export default async function ShakerProductPage({
  searchParams,
}: {
  searchParams: Promise<{ size?: string | string[] }>;
}) {
  const [shaker, { size }] = await Promise.all([loadShaker(), searchParams]);
  const variants = shaker.variants.map((variant) => ({
    ...variant,
    price: SHAKER_PRICE,
    desc: undefined,
  }));
  const selectedSize = variants.find((variant) => variant.name === size)?.name ??
    variants[0].name;
  const product: ProductDetail = {
    slug: SHAKER_PRODUCT_SLUG,
    title: SHAKER_TITLE,
    editLabel: "Everyday Fitness",
    description: SHAKER_DESCRIPTION,
    detailsBody: SHAKER_DETAILS,
    specifications: SHAKER_FEATURES,
    price: formatShakerPrice(SHAKER_PRICE),
    originalPrice: "",
    sold: "",
    rating: "0",
    reviewsCount: "0",
    shippingNotice: "",
    careNotes: [],
    shippingNotes: ["Delivery charges are shown before you place your order.", "Favior currently offers Cash on Delivery."],
    colors: [
      { name: "Stealth Black", value: "#111111" },
      { name: "Desert Nude", value: "#D2B48C" },
    ],
    colorName: "Stealth Black",
    gallery: [{ src: shaker.fallbackImage, alt: SHAKER_TITLE }],
    highlights: [{
      title: "Choose your shaker capacity",
      description: "The 300 mL shaker suits smaller servings. The 750 mL option gives you more room for a larger drink.",
      imageSrc: shaker.fallbackImage,
      imageAlt: SHAKER_TITLE,
    }],
    sizes: variants.map((variant) => variant.name),
    breadcrumb: [],
    deliveryPerks: [],
    completeLook: [],
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-zinc-950">
      <AnnouncementBar />
      <Navbar />
      <div className="pt-20 sm:pt-24 flex-1 flex flex-col">
        <ProductPage key={selectedSize} product={product} shaker={{ variants, initialSize: selectedSize }} />
      </div>
      <FaqSection />
      <SiteFooter />
    </div>
  );
}
