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
  const variant = shaker?.variants.find((option) => option.name === selectedSize);
  const displayedProduct = variant ? {
    ...product,
    id: variant.productId,
    price: formatShakerPrice(variant.price),
    quantity: variant.stock ?? 0,
    inStock: (variant.stock ?? 0) > 0,
  } : product;

  // Dynamic gallery switching based on selected color for shaker
  const currentGallery = useMemo(() => {
    if (!isShaker) return product.gallery;

    const isNude =
      selectedColor.toLowerCase().includes("nude") ||
      selectedColor.toLowerCase().includes("desert") ||
      selectedColor.toLowerCase().includes("dune");

    if (shaker) {
      const black = { src: variant?.image || product.gallery[0].src, alt: product.title + " · Stealth Black" };
      const nude = { src: "/favior_pro_shaker_nude.jpg", alt: product.title + " · Desert Nude" };
      return isNude ? [nude, black] : [black, nude];
    }

    if (isNude) {
      return [
        { src: "/favior_pro_shaker_nude.jpg", alt: "Favior Dune Shaker (700ml) - Desert Nude" },
        { src: "/favior_pro_shaker_black.jpg", alt: "Favior Phantom Shaker (700ml) - Stealth Black" },
      ];
    } else {
      return [
        { src: "/favior_pro_shaker_black.jpg", alt: "Favior Phantom Shaker (700ml) - Stealth Black" },
        { src: "/favior_pro_shaker_nude.jpg", alt: "Favior Dune Shaker (700ml) - Desert Nude" },
      ];
    }
  }, [isShaker, selectedColor, product.gallery, product.title, shaker, variant?.image]);

  return (
    <main
      style={{
        width: "100%",
        backgroundColor: "transparent",
        color: "#111111",
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
      }}
      className="flex-1 min-w-0"
    >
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
              onSizeChange={shaker ? setSelectedSize : undefined}
              selectedColor={selectedColor}
              onColorChange={setSelectedColor}
              activeGallery={currentGallery}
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
