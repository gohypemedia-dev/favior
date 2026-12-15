"use client";

import { formatCapacity } from "@/lib/format-capacity";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { Check } from "lucide-react";
import { useCart } from "@/context/CartContext";
import type { ThreeDShakerData } from "@/lib/server/controllers/three-d-shaker.controller";
import { getShakerCartItem, getShakerProductHref, SHAKER_TITLE } from "@/lib/shaker-product";

const Model3D = dynamic(() => import("@/components/Model3D"), { ssr: false });

export default function Model3DSection({ data }: { data: ThreeDShakerData }) {
  const { addToCart } = useCart();
  const [isDesktop, setIsDesktop] = useState(false);
  const [added, setAdded] = useState(false);
  const [showModel, setShowModel] = useState(false);
  const modelContainer = useRef<HTMLDivElement>(null);

  const { variants } = data;
  const [selectedSize, setSelectedSize] = useState(variants[0].name);
  const localVariant = variants.find((variant) => variant.name === selectedSize) ?? variants[0];

  useEffect(() => {
    const checkDesktop = () => setIsDesktop(window.innerWidth >= 1024);
    checkDesktop();
    window.addEventListener("resize", checkDesktop);
    return () => window.removeEventListener("resize", checkDesktop);
  }, []);

  useEffect(() => {
    if (!modelContainer.current || showModel) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setShowModel(true);
        observer.disconnect();
      }
    }, { rootMargin: "150px" });
    observer.observe(modelContainer.current);
    return () => observer.disconnect();
  }, [data.isActive, showModel]);

  if (!data.isActive) {
    return null;
  }

  const { modelSrc, subtitle, description, features, topMarquee, bottomMarquee } = data;

  // Fixed eye-level front view (no scroll-driven rotation)
  const cameraOrbit = `0deg 75deg ${isDesktop ? "220%" : "170%"}`;

  const item = getShakerCartItem(data, localVariant);
  const currentStock = localVariant.stock;
  const isOutOfStock = typeof currentStock === "number" && currentStock <= 0;

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addToCart({
      ...item,
      maxStock: typeof currentStock === "number" ? currentStock : undefined,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <section className="relative w-full h-screen bg-white text-zinc-900 z-10">
      {/* 100vh Sticky Viewport */}
      <div className="sticky top-0 h-screen w-full flex flex-col justify-center items-center overflow-hidden px-4 sm:px-6 py-4 bg-white">

        {/* Clean Light Studio Ambient Background */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-zinc-100 via-zinc-50 to-white z-0 pointer-events-none" />

        {/* Top Black Marquee Bar (Moving Left - Seamless Infinite Loop) */}
        <div className="absolute top-0 left-0 right-0 overflow-hidden pointer-events-none z-20 select-none bg-black py-6 sm:py-7 flex items-center border-b border-zinc-800 shadow-md">
          <div className="animate-marquee-left flex gap-8 whitespace-nowrap text-xs sm:text-xs font-bold uppercase tracking-[0.25em] text-white py-2.5 leading-relaxed">
            <span>{topMarquee} &nbsp;•&nbsp;</span>
            <span>{topMarquee} &nbsp;•&nbsp;</span>
            <span>{topMarquee} &nbsp;•&nbsp;</span>
            <span>{topMarquee} &nbsp;•&nbsp;</span>
          </div>
        </div>

        {/* Faded Giant FAVIOR Watermark Text for Desktop (Fixed Background) */}
        <div className="hidden lg:flex absolute inset-0 items-center justify-center pointer-events-none z-0 select-none overflow-hidden">
          <span className="font-heading font-extrabold text-[21vw] leading-none uppercase tracking-tighter text-zinc-900/[0.035] whitespace-nowrap">
            FAVIOR
          </span>
        </div>

        {/* Bottom Black Marquee Bar (Moving Right - Seamless Infinite Loop) */}
        <div className="absolute bottom-0 left-0 right-0 overflow-hidden pointer-events-none z-20 select-none bg-black py-6 sm:py-7 flex items-center border-t border-zinc-800 shadow-md">
          <div className="animate-marquee-right flex gap-8 whitespace-nowrap text-xs sm:text-xs font-bold tracking-[0.25em] text-white py-2.5 leading-relaxed">
            <span>{formatCapacity(bottomMarquee)} &nbsp;•&nbsp;</span>
            <span>{formatCapacity(bottomMarquee)} &nbsp;•&nbsp;</span>
            <span>{formatCapacity(bottomMarquee)} &nbsp;•&nbsp;</span>
            <span>{formatCapacity(bottomMarquee)} &nbsp;•&nbsp;</span>
          </div>
        </div>

        {/* Pinned Hero Grid Content */}
        <div className="relative w-full max-w-6xl mx-auto flex flex-col lg:grid lg:grid-cols-2 items-center justify-center gap-1 sm:gap-2 lg:gap-0 h-full z-10 py-2">

          {/* 3D Shaker Model */}
          <div className="col-span-1 flex flex-col items-center justify-center w-full relative z-20">
            {/* Faded Giant FAVIOR Watermark Text for Mobile (Anchored Behind Model) */}
            <div className="lg:hidden absolute inset-0 flex items-center justify-center pointer-events-none z-0 select-none overflow-hidden">
              <span className="font-heading font-extrabold text-[30vw] leading-none uppercase tracking-tighter text-zinc-900/[0.04] whitespace-nowrap">
                FAVIOR
              </span>
            </div>

            <div ref={modelContainer} className="w-full h-[250px] sm:h-[340px] lg:h-[520px] max-w-[250px] sm:max-w-[340px] lg:max-w-[520px] relative flex items-center justify-center z-10">
              {showModel ? (
                <Model3D src={modelSrc} poster={data.fallbackImage} alt={SHAKER_TITLE} cameraOrbit={cameraOrbit} />
              ) : (
                <Image src={data.fallbackImage} alt={SHAKER_TITLE} fill sizes="(min-width: 1024px) 520px, (min-width: 640px) 340px, 250px" className="object-contain" />
              )}
            </div>
          </div>

          {/* Right Column: Specifications Panel */}
          <div className="col-span-1 hero-specs-panel">
            <div>
              <h2 className="hero-spec-title">
                {SHAKER_TITLE}
              </h2>
              <p className="hero-spec-subtitle">
                {subtitle} • <span style={{ textTransform: "none" }}>{formatCapacity(localVariant.name)}</span>
              </p>
            </div>

            {/* Desktop Price */}
            <div className="hero-spec-price hero-price-desktop">
              {item.price}
            </div>

            <div>
              <p className="hero-spec-desc">
                {description}
              </p>
              <ul className="hero-spec-bullets">
                {features.map((feat, idx) => (
                  <li key={idx} className="hero-spec-bullet-item">
                    <span className="hero-spec-bullet-dot" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Capacity / Quantity & Mobile Price Row */}
            <div className="hero-capacity-price-row">
              {/* Capacity / Quantity Pill Selector (Left) */}
              <div className="hero-capacity-container">
                {variants.map((variant) => (
                  <button
                    key={variant.name}
                    type="button"
                    aria-pressed={localVariant.name === variant.name}
                    onClick={() => setSelectedSize(variant.name)}
                    className={`hero-capacity-btn ${
                      localVariant.name === variant.name ? "active" : ""
                    }`}
                  >
                    <span style={{ textTransform: "none" }}>{formatCapacity(variant.name)}</span>
                  </button>
                ))}
              </div>

              {/* Mobile Price (Right, above Add to Cart) */}
              <div className="hero-spec-price hero-price-mobile">
                {item.price}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="hero-action-row">
              {isOutOfStock ? (
                <button
                  type="button"
                  disabled
                  className="hero-btn-buy opacity-50 cursor-not-allowed"
                >
                  Out of Stock
                </button>
              ) : (
                <Link href={getShakerProductHref(localVariant.name)} className="hero-btn-buy">
                  Buy Now
                </Link>
              )}

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className={`hero-btn-cart ${isOutOfStock ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                {isOutOfStock ? (
                  <span>Out of Stock</span>
                ) : added ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span>Added to Cart</span>
                  </>
                ) : (
                  <span>Add to Cart</span>
                )}
              </button>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
