"use client";

import React, { useState, useMemo } from "react";
import { ProductGallery } from "./ProductGallery";
import { ProductSummary } from "./ProductSummary";
import { ProductHighlights } from "./ProductHighlights";
import { ProductReviews } from "./ProductReviews";
import { ProductRecommendations } from "./ProductRecommendations";
import type { ProductDetail } from "./productData";
import type { ThreeDShakerVariant } from "@/lib/server/controllers/three-d-shaker.controller";
import { formatShakerPrice } from "@/lib/shaker-product";
import styles from "./ProductPage.module.css";

const isNudeColor = (color: string) => /nude|desert|dune/i.test(color);
const shakerViews = [
  { file: "three-quarter", label: "three-quarter view" },
  { file: "side", label: "side view" },
  { file: "back", label: "back view" },
  { file: "lid", label: "lid from above" },
];

export function ProductPage({ product, shaker }: {
  product: ProductDetail;
  shaker?: { variants: ThreeDShakerVariant[]; initialSize: string };
}) {
  const isShaker =
    (product.slug && product.slug.toLowerCase().includes("shaker")) ||
    (product.title && product.title.toLowerCase().includes("shaker"));

  const initialColor =
    product.colors && product.colors.length > 0
      ? product.colors[0].name
      : product.colorName || "Standard";

  const [selectedColor, setSelectedColor] = useState(initialColor);
  const [selectedSize, setSelectedSize] = useState(shaker?.initialSize);
  const [hasSwitchedSize, setHasSwitchedSize] = useState(false);
  const handleSizeChange = (size: string) => {
    if (size === selectedSize) return;
    setSelectedSize(size);
    setHasSwitchedSize(true);
  };
  const variant = shaker?.variants.find((option) => option.name === selectedSize);
  const displayedProduct = variant ? {
    ...product,
    id: variant.productId,
    price: formatShakerPrice(variant.price),
    originalPrice: formatShakerPrice(variant.name === "300ml" ? "699" : "999"),
    quantity: variant.stock ?? 0,
    inStock: (variant.stock ?? 0) > 0,
  } : product;

  const shakerImages = useMemo(() => {
    if (!isShaker) return undefined;
    return {
      black: {
        src: (shaker && (variant?.image || product.gallery[0]?.src)) || "/favior_pro_shaker_black.jpg",
        alt: `${product.title} · Stealth Black`,
      },
      nude: { src: "/favior_pro_shaker_nude.jpg", alt: `${product.title} · Desert Nude` },
    };
  }, [isShaker, product.gallery, product.title, shaker, variant?.image]);

  const shakerColor = isNudeColor(selectedColor) ? "nude" : "black";
  const selectedShakerImage = shakerImages?.[shakerColor];
  const uploadedShakerViews = shakerColor === "black" ? variant?.gallery?.slice(1) : undefined;
  const currentGallery = selectedShakerImage
    ? [
        selectedShakerImage,
        ...(uploadedShakerViews?.length ? uploadedShakerViews.map((src, index) => ({
          src,
          alt: `${selectedShakerImage.alt}, view ${index + 2}`,
        })) : shakerViews.map(({ file, label }) => ({
          src: `/shaker-gallery/${shakerColor}-${file}.webp`,
          alt: `${selectedShakerImage.alt}, ${label}`,
        }))),
      ]
    : product.gallery;
  const colorPreviews = shakerImages && Object.fromEntries(product.colors.map(({ name }) => [
    name, (isNudeColor(name) ? shakerImages.nude : shakerImages.black).src,
  ]));

  return (
    <main
      style={{
        width: "100%",
        backgroundColor: "transparent",
        color: "#111111",
      }}
      className="flex-1 min-w-0"
    >
      {hasSwitchedSize && <div key={selectedSize} className={styles.variantPageTransition} aria-hidden="true" />}
      <section className={styles.section}>

        {/* Grid Layout: Sticky Gallery (Left) & Summary (Right) */}
        <div className={styles.grid}>
          {/* Sticky Gallery Column on Desktop (Fits within 100vh Viewport) */}
          <div className={styles.gallery}>
            <ProductGallery key={shaker ? product.slug : selectedColor} images={currentGallery} animateBottle={Boolean(shaker)} />
          </div>

          {/* Product Summary Column */}
          <div className={styles.summaryColumn}>
            <ProductSummary
              product={displayedProduct}
              selectedSize={selectedSize}
              onSizeChange={shaker ? handleSizeChange : undefined}
              hasSwitchedSize={hasSwitchedSize}
              selectedColor={selectedColor}
              onColorChange={setSelectedColor}
              activeGallery={currentGallery}
              colorPreviews={colorPreviews}
            />
          </div>
        </div>
      </section>

      {/* Craftsmanship Highlights */}
      <ProductHighlights highlights={product.highlights} />

      {/* Customer Reviews Section */}
      <ProductReviews productSlug={product.slug} />

      {/* Recommended / You May Also Like Product Grid */}
      <ProductRecommendations
        currentSlug={product.slug}
        currentId={product.id}
        title="You May Also Like"
        subtitle="Curated Recommendations"
      />

    </main>
  );
}
