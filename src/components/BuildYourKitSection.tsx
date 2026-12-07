"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, ArrowRight } from "lucide-react";
import { useCart } from "@/context/CartContext";

export interface KitEssentialItem {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  price: string;
  image: string;
  quantity?: number;
}

interface BuildYourKitSectionProps {
  items: KitEssentialItem[];
}

export function BuildYourKitSection({ items }: BuildYourKitSectionProps) {
  const { addToCart } = useCart();
  const [showAll, setShowAll] = useState(false);
  const displayItems = showAll ? items : items.slice(0, 3);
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
  const totalCount = displayItems.length;

  return (
    <section
      style={{
        width: "100%",
        backgroundColor: "#f7f6f2",
        paddingTop: "56px",
        paddingBottom: "64px",
        borderTop: "1px solid #e5e5e5",
        borderBottom: "1px solid #e5e5e5",
      }}
    >
      <div
        style={{
          maxWidth: "1240px",
          margin: "0 auto",
          paddingLeft: "24px",
          paddingRight: "24px",
          boxSizing: "border-box",
        }}
      >
        {/* Header Row */}
        <div style={{ marginBottom: "28px" }}>
          <h2
            style={{
              fontSize: "clamp(1.85rem, 3.5vw, 2.75rem)",
              fontWeight: 900,
              textTransform: "uppercase",
              letterSpacing: "-0.02em",
              lineHeight: 1.05,
              color: "#111111",
              margin: "0 0 8px 0",
            }}
          >
            BUILD YOUR KIT.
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

        {/* Product Cards Grid matching Bestsellers card design */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayItems.map((item, idx) => {
            const isSelected = selectedIds.includes(item.id);
            const numLabel = String(idx + 1).padStart(2, "0");

            return (
              <article
                key={item.id}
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
                  className={`relative aspect-[4/5] w-full overflow-hidden rounded-2xl sm:rounded-[20px] bg-white shadow-2xs transition-all duration-300 group-hover:shadow-md group-hover:-translate-y-0.5 ${
                    isSelected
                      ? "border-2 border-black"
                      : "border border-neutral-200/80"
                  }`}
                >
                  {/* Top-Left Number Pill */}
                  <span className="absolute left-3 top-3 z-10 text-[11px] font-bold tracking-wider text-neutral-500">
                    {numLabel}
                  </span>

                  {/* Top-Right Selection Checkbox */}
                  <span
                    className={`absolute right-3 top-3 z-10 flex h-6 w-6 items-center justify-center rounded border transition-all duration-150 ${
                      isSelected
                        ? "border-black bg-black text-white"
                        : "border-neutral-300 bg-white text-transparent"
                    }`}
                  >
                    <Check size={14} strokeWidth={3} />
                  </span>

                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-contain p-6 transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                </div>

                {/* Content Details Below Image matching Bestsellers */}
                <div className="mt-3 flex items-center justify-between gap-2 px-1">
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-[14px] font-bold text-neutral-900">
                      {item.name}
                    </h3>
                    <p className="mt-0.5 truncate text-[12px] font-medium text-neutral-500">
                      {item.tagline}
                    </p>
                  </div>
                  <span className="text-[12px] font-bold text-neutral-900 shrink-0">
                    {item.price}
                  </span>
                </div>
              </article>
            );
          })}
        </div>

        {/* Bottom Dark Summary Bar */}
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
            disabled={selectedCount === 0}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "16px",
              backgroundColor: selectedCount === 0 ? "#3f3f46" : "#ffffff",
              color: selectedCount === 0 ? "#a1a1aa" : "#111111",
              padding: "16px 28px",
              fontSize: "12px",
              fontWeight: 800,
              textTransform: "uppercase",
              letterSpacing: "0.12em",
              border: "none",
              cursor: selectedCount === 0 ? "not-allowed" : "pointer",
              transition: "background-color 0.2s ease",
            }}
          >
            <span>SHOP THE KIT</span>
            <ArrowRight size={15} />
          </button>
        </div>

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
          {items.length > 3 && (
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
