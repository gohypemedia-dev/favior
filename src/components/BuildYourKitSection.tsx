"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, ArrowRight } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { ProductCardRow } from "./ProductCardRow";
import headingStyles from "./ProductSectionHeading.module.css";
import { ProductHoverImage } from "./ProductHoverImage";

export interface KitEssentialItem {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  price: string;
  image: string;
  hoverImage?: string;
  quantity?: number;
}

interface BuildYourKitSectionProps {
  items: KitEssentialItem[];
}

export function BuildYourKitSection({ items }: BuildYourKitSectionProps) {
  const { addToCart } = useCart();
  const [showAll, setShowAll] = useState(false);
  const displayItems = showAll ? items : items.slice(0, 4);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const toggleItem = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleShopKit = () => {
    const chosen = displayItems.filter((item) => selectedIds.includes(item.id));
    if (chosen.length === 0) return;
    for (const item of chosen) {
      addToCart({
        id: item.id,
        productId: item.id,
        slug: item.slug,
        name: item.name,
        price: item.price,
        image: item.image,
        quantity: 1,
        maxStock: item.quantity,
      });
    }
  };

  const selectedCount = selectedIds.length;

  return (
    <section
      style={{
        width: "100%",
        backgroundColor: "#f7f6f2",
        paddingTop: "56px",
        paddingBottom: "64px",
        paddingLeft: "16px",
        paddingRight: "16px",
        borderTop: "1px solid #e5e5e5",
        borderBottom: "1px solid #e5e5e5",
      }}
    >
      <div
        style={{
          maxWidth: "1756px",
          margin: "0 auto",
          width: "100%",
          paddingLeft: "0px",
          paddingRight: "0px",
          boxSizing: "border-box",
        }}
      >
        {/* Header Row */}
        <div style={{ marginBottom: "28px" }}>
          <h2 className={headingStyles.heading} style={{ marginBottom: "8px" }}>
            BUILD YOUR KIT
          </h2>
          <p
            style={{
              fontSize: "14px",
              color: "#52525b",
              margin: 0,
            }}
          >
            Everything you need for your next session.
          </p>
        </div>

        <ProductCardRow
          items={displayItems}
          expanded={showAll}
          renderCard={(item) => {
            const isSelected = selectedIds.includes(item.id);

            return (
              <article
                role="button"
                tabIndex={0}
                onClick={() => toggleItem(item.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggleItem(item.id);
                  }
                }}
                className="group relative flex w-full min-w-0 flex-col cursor-pointer select-none transition-all duration-300"
              >
                {/* Rounded Image Container matching Bestsellers ProductCard */}
                <div
                  className={`relative aspect-[3/4] lg:aspect-[2/3] sm:aspect-[4/5] w-full overflow-hidden rounded-2xl sm:rounded-[20px] bg-white shadow-2xs transition-all duration-300 group-hover:shadow-md group-hover:-translate-y-0.5 ${
                    isSelected
                      ? "border-2 border-black"
                      : "border border-neutral-200/80"
                  }`}
                >
                  {/* Top-Right Selection Checkbox (visible when selected or on hover) */}
                  <span
                    className={`absolute right-3 top-3 z-10 flex h-6 w-6 items-center justify-center rounded border transition-all duration-150 ${
                      isSelected
                        ? "border-black bg-black text-white opacity-100"
                        : "border-neutral-300 bg-white/80 text-transparent opacity-0 group-hover:opacity-40"
                    }`}
                  >
                    <Check size={14} strokeWidth={3} />
                  </span>

                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="(min-width: 1756px) 426px, (min-width: 1024px) 25vw, 50vw"
                    className="object-contain p-2 sm:p-2.5 transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  {item.hoverImage && (
                    <ProductHoverImage
                      src={item.hoverImage}
                      sizes="(min-width: 1756px) 426px, (min-width: 1024px) 25vw, 50vw"
                    />
                  )}
                </div>

                {/* Content Details Below Image matching Bestsellers */}
                <div className="mt-4 flex items-center justify-between gap-2 px-1" style={{ marginTop: "16px" }}>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-[13px] sm:text-[14px] font-bold text-neutral-900 transition-colors group-hover:text-neutral-600">
                      {item.name}
                    </h3>
                    <div className="mt-0.5 flex items-center gap-2">
                      <span className="text-[11px] sm:text-[12px] font-medium text-neutral-500">
                        {item.price}
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            );
          }}
        />

        {/* Bottom Dark Summary Bar */}
        {selectedCount > 0 && (
          <div
            style={{
              marginTop: "24px",
              backgroundColor: "#111111",
              color: "#ffffff",
              padding: "20px 28px",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "16px",
            }}
          >
            <div>
              <p
                style={{
                  fontSize: "10px",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.14em",
                  color: "#a1a1aa",
                  margin: "0 0 4px 0",
                }}
              >
                YOUR KIT
              </p>
              <p
                style={{
                  fontSize: "18px",
                  fontWeight: 800,
                  color: "#ffffff",
                  margin: "0 0 2px 0",
                }}
              >
                {selectedCount} {selectedCount === 1 ? "essential" : "essentials"} selected
              </p>
              <p
                style={{
                  fontSize: "12px",
                  color: "#a1a1aa",
                  margin: 0,
                }}
              >
                Ready for your next workout.
              </p>
            </div>

            <button
              type="button"
              onClick={handleShopKit}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "16px",
                backgroundColor: "#ffffff",
                color: "#111111",
                padding: "16px 28px",
                fontSize: "12px",
                fontWeight: 800,
                textTransform: "uppercase",
                letterSpacing: "0.12em",
                border: "none",
                cursor: "pointer",
                transition: "background-color 0.2s ease",
              }}
            >
              <span>SHOP THE KIT</span>
              <ArrowRight size={15} />
            </button>
          </div>
        )}

        {/* View All Option */}
        <div
          style={{
            marginTop: "28px",
            display: "flex",
            justifyContent: "center",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          {items.length > 4 && (
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="inline-flex items-center justify-center bg-transparent hover:bg-[#111111] text-[#111111] hover:text-white border border-[#111111] text-[11px] font-semibold uppercase tracking-[0.18em] leading-none transition-colors duration-200 cursor-pointer"
              style={{ padding: "16px 32px", lineHeight: 1 }}
            >
              {showAll ? "Show Less" : "View All Essentials"}
            </button>
          )}
          <Link
            href="/collections"
            className="inline-flex items-center justify-center bg-transparent hover:bg-[#111111] text-[#111111] hover:text-white border border-[#111111] text-[11px] font-semibold uppercase tracking-[0.18em] leading-none transition-colors duration-200 cursor-pointer"
            style={{ padding: "16px 32px", lineHeight: 1, textDecoration: "none" }}
          >
            View All Products
          </Link>
        </div>
      </div>
    </section>
  );
}
