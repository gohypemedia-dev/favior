"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, ChevronLeft, ChevronRight, Check, ShoppingBag } from "lucide-react";
import { SHAKER_PRODUCT_SLUG } from "@/lib/shaker-product";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { ProductHoverImage } from "./ProductHoverImage";

export interface Product {
  id: string;
  slug?: string;
  name: string;
  price: string;
  image?: string;
  img?: string;
  hoverImage?: string;
  alt?: string;
  badge?: string;
  gallery?: string[];
  href?: string;
  desc?: string;
  originalPrice?: string;
  rating?: number;
  reviews?: number;
  swatches?: string[];
  quantity?: number;
  inStock?: boolean;
}

interface ProductCardProps {
  product: Product;
  onAddToCart?: (product: Product) => void;
  onWishlistToggle?: (product: Product, isWishlisted: boolean) => void;
  onQuickView?: (product: Product) => void;
}

export function ProductCard({
  product,
  onAddToCart,
  onWishlistToggle,
  onQuickView,
}: ProductCardProps) {
  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const mainImage = product.image || product.img || "";
  const gallery = product.gallery && product.gallery.length > 0 ? product.gallery : (mainImage ? [mainImage] : []);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const isWishlisted = isInWishlist(product.id);
  const [added, setAdded] = useState(false);

  // Touch Swipe Gesture State
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const activeImage = gallery[activeImageIndex] ?? mainImage;
  const hasGalleryControls = gallery.length > 1;

  const handlePreviousImage = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    e?.preventDefault();
    setActiveImageIndex((currentIndex) => (currentIndex - 1 + gallery.length) % gallery.length);
  };

  const handleNextImage = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    e?.preventDefault();
    setActiveImageIndex((currentIndex) => (currentIndex + 1) % gallery.length);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const deltaX = touchStartX.current - e.changedTouches[0].clientX;
    const deltaY = Math.abs(touchStartY.current - e.changedTouches[0].clientY);

    if (Math.abs(deltaX) > deltaY && Math.abs(deltaX) > 20) {
      if (deltaX > 0) handleNextImage();
      else handlePreviousImage();
    }
    touchStartX.current = null;
    touchStartY.current = null;
  };

  const toggleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const nextState = !isWishlisted;
    if (nextState) {
      addToWishlist({
        id: product.id,
        name: product.name,
        price: product.price,
        originalPrice: product.originalPrice,
        image: mainImage,
        slug: product.id,
      });
    } else {
      removeFromWishlist(product.id);
    }
    onWishlistToggle?.(product, nextState);
  };

  const isOutOfStock =
    product.inStock === false ||
    (typeof product.quantity === "number" && product.quantity <= 0);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (isOutOfStock) return;
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      originalPrice: product.originalPrice,
      image: mainImage,
      slug: product.id,
    });
    onAddToCart?.(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const slugMap: Record<string, string> = {
    p1: "favior-heritage-gym-duffle-bag",
    p2: "favior-pro-series-shaker-stealth-black",
    p3: "favior-complete-gym-kit",
    p4: "favior-luxury-gym-towel",
    c1: "favior-pro-series-shaker-stealth-black",
    c2: "favior-pro-series-shaker-stealth-black",
    c3: "favior-complete-gym-kit",
    c4: "favior-resistance-loop-bands-5-pack",
    c5: "favior-pro-series-shaker-stealth-black",
    c6: "favior-heritage-gym-duffle-bag",
  };

  const productHref =
    product.href ||
    (product.slug ? `/products/${product.slug}` : undefined) ||
    (slugMap[product.id]
      ? `/products/${slugMap[product.id]}`
      : product.id
      ? `/products/${product.id}`
      : "/products/favior-pro-series-shaker-stealth-black");

  return (
    <article className="group relative flex w-full min-w-0 flex-col cursor-pointer select-none transition-all duration-300">
      {/* Image Container with Rounded Corners & Soft Neutral Background matching Reference Image 2 */}
      <div
        className="relative aspect-[3/4] lg:aspect-[2/3] sm:aspect-[4/5] w-full overflow-hidden rounded-2xl sm:rounded-[20px] bg-white border border-neutral-200/80 shadow-2xs transition-all duration-300 group-hover:shadow-md group-hover:-translate-y-0.5 touch-pan-y"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <Link href={productHref} className="absolute inset-0 z-0 cursor-pointer">
          {activeImage ? (
            <Image
              src={activeImage}
              alt={product.alt || product.name}
              fill
              sizes="(min-width: 1756px) 426px, (min-width: 1024px) 25vw, 50vw"
              className="object-contain p-2 sm:p-2.5 transition-transform duration-500 ease-out group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-neutral-50 text-neutral-400 text-xs uppercase font-medium">
              No Image
            </div>
          )}
          {activeImage && product.hoverImage && (
            <ProductHoverImage
              src={product.hoverImage}
              sizes="(min-width: 1756px) 426px, (min-width: 1024px) 25vw, 50vw"
            />
          )}
        </Link>

        {/* Out of Stock Badge */}
        {isOutOfStock && (
          <div className="absolute left-2.5 top-2.5 sm:left-3 sm:top-3 z-10 flex items-center gap-1 rounded bg-black/85 px-2 py-0.5 text-[9px] sm:text-[10px] font-bold tracking-wider text-white uppercase backdrop-blur-xs shadow-xs">
            OUT OF STOCK
          </div>
        )}

        {/* Circular Wishlist Button matching Reference Image 2 Top-Right placement */}
        <button
          type="button"
          aria-label="Add to wishlist"
          onClick={toggleWishlist}
          className="absolute right-3 top-3 z-10 flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-white text-neutral-800 shadow-sm border border-neutral-100 transition-all duration-200 hover:scale-110 hover:bg-white active:scale-95 cursor-pointer"
        >
          <Heart
            className={`h-3.5 w-3.5 sm:h-4 sm:w-4 transition-colors duration-200 ${
              isWishlisted ? "fill-black text-black" : "text-neutral-700 stroke-[1.6]"
            }`}
          />
        </button>

        {/* Hover Navigation Arrows */}
        {hasGalleryControls && (
          <>
            <button
              type="button"
              aria-label="Previous image"
              onClick={handlePreviousImage}
              className="absolute left-2.5 top-1/2 z-20 hidden h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-neutral-900 shadow-md opacity-0 transition-all duration-200 ease-out [@media(hover:hover)]:group-hover:opacity-100 hover:scale-110 active:scale-95 sm:flex border border-neutral-200/50"
            >
              <ChevronLeft className="h-3.5 w-3.5 stroke-[2]" />
            </button>
            <button
              type="button"
              aria-label="Next image"
              onClick={handleNextImage}
              className="absolute right-2.5 top-1/2 z-20 hidden h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-neutral-900 shadow-md opacity-0 transition-all duration-200 ease-out [@media(hover:hover)]:group-hover:opacity-100 hover:scale-110 active:scale-95 sm:flex border border-neutral-200/50"
            >
              <ChevronRight className="h-3.5 w-3.5 stroke-[2]" />
            </button>
          </>
        )}

        {/* Clean Subtle Dots */}
        {hasGalleryControls && (
          <div className="absolute bottom-2.5 inset-x-0 z-10 flex items-center justify-center">
            <div className="flex items-center gap-1 rounded-full bg-black/15 px-2 py-0.5 backdrop-blur-xs">
              {gallery.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Go to image ${idx + 1}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    setActiveImageIndex(idx);
                  }}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === activeImageIndex
                      ? "w-3 bg-black"
                      : "w-1.5 bg-black/30 hover:bg-black/60"
                  }`}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Content Details Below Image matching Reference Image 2 */}
      <div className="mt-4 flex items-center justify-between gap-2 px-1" style={{ marginTop: "16px" }}>
        <Link href={productHref} className="min-w-0 flex-1 block group/title">
          <h3 className="truncate text-[13px] sm:text-[14px] font-bold text-neutral-900 transition-colors group-hover/title:text-neutral-600">
            {product.name}
          </h3>
          <div className="mt-0.5 flex items-center gap-2">
            <span className="text-[11px] sm:text-[12px] font-medium text-neutral-500">
              {product.price}
            </span>
            {product.originalPrice && (
              <span className="text-[10px] sm:text-[11px] font-normal line-through text-neutral-400">
                {product.originalPrice}
              </span>
            )}
          </div>
        </Link>

        {/* Shopping Bag Add to Cart Button matching Reference Image 2 */}
        {product.slug === SHAKER_PRODUCT_SLUG ? (
          <Link href={productHref} aria-label="Choose shaker size" title="Choose shaker size" className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-neutral-300 hover:bg-black hover:text-white">
            <ShoppingBag className="h-3.5 w-3.5" />
          </Link>
        ) : <button
          type="button"
          aria-label={isOutOfStock ? "Out of stock" : "Add to cart"}
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded border transition-all duration-200 ${
            isOutOfStock
              ? "border-neutral-200 bg-neutral-100 text-neutral-400 cursor-not-allowed opacity-60"
              : added
              ? "bg-black text-white border-black"
              : "border-neutral-300 bg-white text-neutral-800 hover:bg-black hover:text-white hover:border-black active:scale-95 cursor-pointer"
          }`}
        >
          {added ? (
            <Check className="h-3.5 w-3.5 stroke-[2.5]" />
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
              className="h-3.5 w-3.5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007Z"
              />
            </svg>
          )}
        </button>}
      </div>
    </article>
  );
}

export default ProductCard;
