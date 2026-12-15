"use client";

import React, { useState, useEffect, useId } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, RefreshCcw, ShieldCheck, Truck } from "lucide-react";
import type { ProductDetail } from "./productData";
import { formatPrice, useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { getShakerVariantSlug, SHAKER_PRODUCT_SLUG } from "@/lib/shaker-product";
import { getFitnessProductDetails } from "@/lib/fitness-product-details";
import { parsePriceNumber } from "@/lib/format-price";
import styles from "./ProductPage.module.css";

interface ProductSummaryProps {
  product: ProductDetail;
  selectedColor?: string;
  onColorChange?: (color: string) => void;
  activeGallery?: { src: string; alt?: string }[];
  colorPreviews?: Record<string, string>;
  selectedSize?: string;
  onSizeChange?: (size: string) => void;
  hasSwitchedSize?: boolean;
}

export function ProductSummary({
  product,
  selectedColor: controlledSelectedColor,
  onColorChange,
  activeGallery,
  colorPreviews,
  selectedSize: controlledSize,
  onSizeChange,
  hasSwitchedSize = false,
}: ProductSummaryProps) {
  const { addToCart, appliedCoupon, applyCoupon, removeCoupon, freeShippingThreshold } = useCart();
  const { addToWishlist, removeFromWishlist, wishlist } = useWishlist();

  const isShaker =
    (product.slug && product.slug.toLowerCase().includes("shaker")) ||
    (product.title && product.title.toLowerCase().includes("shaker"));
  const isSizeVariantShaker = product.slug === SHAKER_PRODUCT_SLUG;
  const showDefaultSocialProof = !isSizeVariantShaker && !getFitnessProductDetails(product.slug);
  const currentPrice = parsePriceNumber(product.price);
  const mrp = parsePriceNumber(product.originalPrice);
  const hasDiscount = currentPrice > 0 && mrp > currentPrice;
  const discountPercent = hasDiscount ? Math.round(((mrp - currentPrice) / mrp) * 100) : 0;
  const displayedPrice = product.price.trim();
  const shippingNotice = product.shippingNotice ?? `INCL. OF ALL TAXES • FREE DOMESTIC SHIPPING ON ORDERS OF ${formatPrice(freeShippingThreshold)} OR MORE`;

  const isOutOfStock =
    product.inStock === false ||
    (typeof product.quantity === "number" && product.quantity <= 0);

  const [internalColor, setInternalColor] = useState(
    product.colors && product.colors.length > 0 ? product.colors[0].name : product.colorName
  );

  const selectedColor = controlledSelectedColor ?? internalColor;

  const handleSelectColor = (colorName: string) => {
    setInternalColor(colorName);
    onColorChange?.(colorName);
  };

  const isNude =
    isShaker &&
    (selectedColor.toLowerCase().includes("nude") ||
      selectedColor.toLowerCase().includes("desert") ||
      selectedColor.toLowerCase().includes("dune"));

  const displayedTitle = isShaker && !isSizeVariantShaker
    ? isNude
      ? "Favior Dune Shaker (700ml)"
      : "Favior Phantom Shaker (700ml)"
    : product.title;

  const currentImageSrc =
    (activeGallery && activeGallery[0]?.src) ||
    (isShaker
      ? isNude
        ? "/favior_pro_shaker_nude.jpg"
        : "/favior_pro_shaker_black.jpg"
      : (product.gallery && product.gallery[0] ? product.gallery[0].src : ""));

  const [internalSize, setInternalSize] = useState(
    product.sizes && product.sizes.length > 0 ? product.sizes[0] : "Standard"
  );
  const selectedSize = controlledSize ?? internalSize;
  const descriptionHighlights = (product.specifications ?? [])
    .map((specification) => specification.trim())
    .filter((specification) => specification && specification !== product.description.trim())
    .slice(0, 3);
  if (isSizeVariantShaker && product.sizes.length > 0) {
    descriptionHighlights.unshift(`Available capacities: ${product.sizes.join(" and ")}`);
  }
  const activeSlug = isSizeVariantShaker
    ? getShakerVariantSlug(selectedSize)
    : isShaker ? "favior-pro-series-shaker-stealth-black" : product.slug;
  const selectedProductName = isSizeVariantShaker ? `${displayedTitle} (${selectedSize})` : displayedTitle;
  const [reviewsCount, setReviewsCount] = useState(Number(product.reviewsCount) || 128);
  const [averageRating, setAverageRating] = useState(Number(product.rating) || 4.9);
  const [cartState, setCartState] = useState<"idle" | "adding" | "added">("idle");
  const wishlistKey = isShaker ? activeSlug : (product.id || product.slug);
  const saved = wishlist.find((entry) => entry.id === wishlistKey || entry.productId === wishlistKey ||
    (isSizeVariantShaker && (entry.slug === activeSlug || entry.productId === product.id)));
  const isWishlisted = Boolean(saved);
  const [isDescExpanded, setIsDescExpanded] = useState(false);
  const [activeAccordion, setActiveAccordion] = useState<"care" | "shipping" | null>(null);
  const [activePolicy, setActivePolicy] = useState<"shipping" | "exchange" | "payment" | null>(null);
  const policyPanelId = useId();
  const shippingThreshold = formatPrice(freeShippingThreshold);
  const policies = [
    {
      id: "shipping",
      icon: Truck,
      label: "Free shipping",
      sub: `Orders ${shippingThreshold} and up`,
      text: `Favior offers free domestic shipping when your order subtotal is ${shippingThreshold} or more. For smaller orders, the delivery charge is shown before you place your order. Once your order is dispatched, you'll receive a tracking link through your registered email or mobile number.`,
      href: "/shipping",
      link: "Shipping & delivery policy",
    },
    {
      id: "exchange",
      icon: RefreshCcw,
      label: "Returns & exchange",
      sub: "Eligibility and help",
      text: "Eligible products can be returned within 7 days of delivery. Keep the item unused and undamaged with its original packaging, tags and accessories. For a damaged, defective or incorrect item, email returns@favior.com within 48 hours of delivery.",
      href: "/returns",
      link: "Exchange & returns policy",
    },
    {
      id: "payment",
      icon: ShieldCheck,
      label: "Payment options",
      sub: "Cash on delivery",
      text: "Favior currently accepts Cash on Delivery at checkout. You'll see your order total, discounts and any delivery charge before confirming. Pay the amount due when your order arrives.",
    },
  ] as const;
  const selectedPolicy = policies.find((policy) => policy.id === activePolicy);

  useEffect(() => {
    const key = `reviews_${product.slug}`;
    const stored = localStorage.getItem(key);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const baseCount = 5;
          const baseSum = 24;
          const userSum = parsed.reduce(
            (sum: number, r: { rating?: number }) => sum + Number(r.rating || 5),
            0
          );
          const totalCount = parsed.length + baseCount;
          setReviewsCount(totalCount);
          setAverageRating(Number(((baseSum + userSum) / totalCount).toFixed(1)));
        }
      } catch {
        // use default
      }
    }
  }, [product.slug]);

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addToCart({
      id: isShaker ? activeSlug : (product.id || product.slug),
      slug: activeSlug,
      name: selectedProductName,
      price: product.price,
      originalPrice: product.originalPrice,
      image: currentImageSrc,
      color: selectedColor,
      size: selectedSize,
      maxStock: isSizeVariantShaker ? product.quantity : undefined,
    });
    setCartState("added");
    setTimeout(() => {
      setCartState("idle");
    }, 2000);
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    addToCart({
      id: isShaker ? activeSlug : (product.id || product.slug),
      slug: activeSlug,
      name: selectedProductName,
      price: product.price,
      originalPrice: product.originalPrice,
      image: currentImageSrc,
      color: selectedColor,
      size: selectedSize,
      maxStock: isSizeVariantShaker ? product.quantity : undefined,
    });
    window.location.href = "/checkout";
  };

  const handleApplyCoupon = (code: string) => {
    if (appliedCoupon === code) {
      removeCoupon();
    } else {
      applyCoupon(code);
    }
  };

  return (
    <aside
      style={{
        width: "100%",
        color: "#111111",
        backgroundColor: "transparent",
      }}
      className="self-start"
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
        {/* Rating Overview & Brand Label */}
        <div>
          {(showDefaultSocialProof || Number(product.reviewsCount) > 0) && (
          <button
            type="button"
            onClick={() =>
              document.getElementById("reviews")?.scrollIntoView({ behavior: "smooth" })
            }
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: 0,
              margin: "0 0 6px 0",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "2px" }}>
              {[1, 2, 3, 4, 5].map((star) => (
                <span
                  key={star}
                  style={{
                    fontSize: "13px",
                    lineHeight: "1",
                    color: star <= Math.round(averageRating) ? "#111111" : "rgba(0,0,0,0.18)",
                  }}
                >
                  ★
                </span>
              ))}
            </div>
            <span
              style={{
                fontSize: "11px",
                fontWeight: "600",
                letterSpacing: "0.08em",
                color: "#666666",
                textTransform: "uppercase",
              }}
            >
              {averageRating} ({reviewsCount} REVIEWS)
            </span>
          </button>
          )}

          {!isSizeVariantShaker && (
            <p
              style={{
                fontSize: "11px",
                fontWeight: "600",
                textTransform: "uppercase",
                letterSpacing: "0.22em",
                color: "#767676",
                margin: "0 0 6px 0",
              }}
            >
              {product.editLabel || "FAVIOR CORE"}
            </p>
          )}

          {/* Main Product Title */}
          <h1
            style={{
              fontSize: "26px",
              fontWeight: "600",
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              lineHeight: "1.2",
              color: "#111111",
              margin: 0,
            }}
          >
            {displayedTitle}
          </h1>
        </div>

        {/* Pricing Block & Sold Pill */}
        <div
          style={{
            borderBottom: "1px solid rgba(0, 0, 0, 0.08)",
            paddingBottom: "16px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              flexWrap: "wrap",
            }}
          >
            <div
              key={hasSwitchedSize ? selectedSize : undefined}
              className={`flex items-baseline gap-2 whitespace-nowrap ${hasSwitchedSize ? styles.variantPriceReveal : ""}`}
            >
              {discountPercent > 0 && (
                <span className="text-[28px] leading-none font-normal text-[#c60030]">
                  −{discountPercent}%
                </span>
              )}
              <span className="text-[34px] leading-none font-medium tracking-tight text-[#111111]">
                {displayedPrice.startsWith("₹") ? (
                  <><span className="align-super text-base">₹</span>{displayedPrice.slice(1).trimStart()}</>
                ) : displayedPrice}
              </span>
            </div>

            {/* Sold Pill Badge */}
            {(showDefaultSocialProof || product.sold) && (
            <span
              style={{
                backgroundColor: "#000000",
                color: "#FFFFFF",
                fontSize: "10px",
                fontWeight: "700",
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                padding: "3px 8px",
                borderRadius: "2px",
                lineHeight: "1.2",
              }}
            >
              {product.sold || "1,238 SOLD TODAY"}
            </span>
            )}
          </div>

          {hasDiscount && (
            <p className="mt-2 text-sm text-[#565959]">
              M.R.P. <del>{product.originalPrice}</del>
            </p>
          )}

          {shippingNotice && (
            <p
              style={{
                fontSize: "10px",
                fontWeight: "500",
                color: "#888888",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                margin: "6px 0 0 0",
              }}
            >
              {shippingNotice}
            </p>
          )}

          {/* Out of Stock Notice */}
          {isOutOfStock && (
            <div
              style={{
                marginTop: "12px",
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                backgroundColor: "#FEF2F2",
                border: "1px solid #FCA5A5",
                borderRadius: "4px",
                padding: "6px 12px",
              }}
            >
              <span
                style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  backgroundColor: "#EF4444",
                  display: "inline-block",
                }}
              />
              <span
                style={{
                  fontSize: "11px",
                  fontWeight: "700",
                  letterSpacing: "0.08em",
                  color: "#B91C1C",
                  textTransform: "uppercase",
                }}
              >
                OUT OF STOCK
              </span>
            </div>
          )}
        </div>

        {/* Short Description */}
        <div>
          <h2
            style={{
              fontSize: "12px",
              fontWeight: "700",
              textTransform: "uppercase",
              letterSpacing: "0.12em",
              color: "#111111",
              margin: "0 0 8px 0",
            }}
          >
            DESCRIPTION:
          </h2>
          <p
            style={{
              fontSize: "13.5px",
              fontWeight: "400",
              lineHeight: "1.75",
              color: "#4A4A4A",
              letterSpacing: "0.01em",
              margin: 0,
            }}
          >
            {isDescExpanded || product.description.length <= 150
              ? product.description
              : `${product.description.slice(0, 150)}...`}
            {product.description.length > 150 && (
              <button
                type="button"
                onClick={() => setIsDescExpanded(!isDescExpanded)}
                style={{
                  fontWeight: "600",
                  color: "#111111",
                  textDecoration: "underline",
                  textUnderlineOffset: "3px",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  marginLeft: "6px",
                  padding: 0,
                  fontSize: "13px",
                }}
              >
                {isDescExpanded ? "See Less" : "See More..."}
              </button>
            )}
          </p>
          {descriptionHighlights.length > 0 && (
            <ul className={styles.descriptionHighlights}>
              {descriptionHighlights.map((highlight, index) => (
                <li key={index}>{highlight}</li>
              ))}
            </ul>
          )}
          <div className={styles.purchasePolicies}>
            <div className={styles.trustGrid}>
              {policies.map(({ id, icon: Icon, label, sub }) => (
                <button
                  key={id}
                  type="button"
                  className={styles.policyButton}
                  aria-expanded={activePolicy === id}
                  aria-controls={policyPanelId}
                  onClick={() => setActivePolicy((current) => current === id ? null : id)}
                >
                  <span className={styles.policyLabel}>
                    <Icon size={14} aria-hidden="true" />
                    {label}
                  </span>
                  <span className={styles.policySubtitle}>{sub}</span>
                </button>
              ))}
            </div>
            <div id={policyPanelId} className={styles.policyPanel} hidden={!selectedPolicy}>
              {selectedPolicy && (
                <>
                  <h3>{selectedPolicy.label}</h3>
                  <p>{selectedPolicy.text}</p>
                  {"href" in selectedPolicy && <Link href={selectedPolicy.href}>{selectedPolicy.link}</Link>}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Colour options */}
        {product.colors && product.colors.length > 0 && (
          <div>
            <div style={{ marginBottom: "8px" }}>
              <span
                style={{
                  fontSize: "11px",
                  fontWeight: "700",
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                  color: "#333333",
                }}
              >
                COLOR:{" "}
                <span style={{ fontWeight: "500", color: "#111111" }}>{selectedColor}</span>
              </span>
            </div>
            <div role="group" aria-label="Product colour" className="flex flex-wrap items-stretch gap-2.5">
              {product.colors.map((color) => {
                const isSelected = selectedColor.toLowerCase() === color.name.toLowerCase();
                const preview = colorPreviews?.[color.name];
                if (preview) {
                  return (
                    <button
                      key={color.name}
                      type="button"
                      title={color.name}
                      aria-pressed={isSelected}
                      onClick={() => handleSelectColor(color.name)}
                      className="w-24 cursor-pointer overflow-hidden rounded-lg border border-neutral-300 bg-white text-left transition-colors hover:border-neutral-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black aria-pressed:border-black aria-pressed:ring-1 aria-pressed:ring-black"
                    >
                      <span className="relative block aspect-square border-b border-neutral-100">
                        <Image src={preview} alt="" fill sizes="96px" className="object-contain p-1.5" />
                      </span>
                      <span className="block px-2 py-1.5 tabular-nums">
                        <span className="sr-only">{color.name} </span>
                        <span className="block text-sm font-semibold text-neutral-900">{product.price}</span>
                        {hasDiscount && (
                          <span className="block text-xs text-neutral-600">
                            <span className="sr-only">M.R.P. </span>
                            <del>{product.originalPrice}</del>
                          </span>
                        )}
                      </span>
                    </button>
                  );
                }
                return (
                  <button
                    key={color.name}
                    type="button"
                    title={color.name}
                    aria-label={color.name}
                    aria-pressed={isSelected}
                    onClick={() => handleSelectColor(color.name)}
                    style={{
                      width: "32px",
                      height: "32px",
                      borderRadius: "999px",
                      border: isSelected ? "2px solid #111111" : "1px solid rgba(0,0,0,0.2)",
                      padding: "2px",
                      background: "transparent",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transition: "all 0.2s ease",
                    }}
                  >
                    <span
                      style={{
                        width: "100%",
                        height: "100%",
                        borderRadius: "999px",
                        backgroundColor: color.value,
                        display: "block",
                        border: "1px solid rgba(0,0,0,0.12)",
                      }}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Size Selection (If provided) */}
        {product.sizes && product.sizes.length > 0 && (
          <div>
            <div style={{ marginBottom: "8px" }}>
              <span
                style={{
                  fontSize: "11px",
                  fontWeight: "700",
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                  color: "#333333",
                }}
              >
                SELECT OPTION:{" "}
                <span style={{ fontWeight: "500", color: "#111111" }}>{selectedSize}</span>
              </span>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {product.sizes.map((size) => {
                const isSelected = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      if (onSizeChange) onSizeChange(size);
                      else setInternalSize(size);
                    }}
                    style={{
                      position: "relative",
                      minWidth: "60px",
                      height: "38px",
                      padding: "0 14px",
                      border: isSelected ? "1.5px solid #111111" : "1px solid rgba(0,0,0,0.18)",
                      backgroundColor: isSelected ? "#000000" : "transparent",
                      color: isSelected ? "#FFFFFF" : "#111111",
                      fontSize: "11px",
                      fontWeight: "600",
                      textTransform: "uppercase",
                      letterSpacing: "0.1em",
                      cursor: "pointer",
                      transition: "all 0.15s ease",
                    }}
                  >
                    {isSizeVariantShaker ? size.replace(/ml$/i, " ml") : size}
                    {isSelected && hasSwitchedSize && (
                      <span aria-hidden="true" className={styles.variantSwitchLine} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Coupons Module (Theme Neutral Background - No Cream) */}
        <div style={{ paddingTop: "6px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "10px",
            }}
          >
            <h3
              style={{
                fontSize: "11px",
                fontWeight: "700",
                textTransform: "uppercase",
                letterSpacing: "0.12em",
                color: "#111111",
                margin: 0,
              }}
            >
              AVAILABLE COUPONS
            </h3>
            <span
              style={{
                fontSize: "10px",
                fontWeight: "600",
                textTransform: "uppercase",
                letterSpacing: "0.12em",
                color: "#888888",
                cursor: "pointer",
              }}
            >
              VIEW ALL
            </span>
          </div>

          <div className={styles.couponGrid}>
            {/* Coupon 1 */}
            <div
              onClick={() => handleApplyCoupon("SAVE300")}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: "10px 12px",
                backgroundColor: "transparent",
                border:
                  appliedCoupon === "SAVE300"
                    ? "1.5px solid #111111"
                    : "1px solid rgba(0, 0, 0, 0.12)",
                cursor: "pointer",
                userSelect: "none",
                transition: "all 0.2s ease",
              }}
            >
              <div
                style={{
                  width: "32px",
                  height: "32px",
                  borderRadius: "999px",
                  backgroundColor: "#000000",
                  color: "#FFFFFF",
                  fontSize: "8.5px",
                  fontWeight: "700",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  letterSpacing: "0.04em",
                }}
              >
                FLAT
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <p
                  style={{
                    fontSize: "10.5px",
                    fontWeight: "700",
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    margin: 0,
                    color: "#111111",
                  }}
                >
                  FLAT ₹300 OFF
                </p>
                <p
                  style={{
                    fontSize: "9px",
                    color: "#666666",
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    margin: "2px 0 0 0",
                  }}
                >
                  {appliedCoupon === "SAVE300" ? (
                    <span style={{ color: "#111111", fontWeight: "700" }}>APPLIED ✓</span>
                  ) : (
                    "CODE: SAVE300"
                  )}
                </p>
              </div>
            </div>

            {/* Coupon 2 */}
            <div
              onClick={() => handleApplyCoupon("FREEBELT")}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: "10px 12px",
                backgroundColor: "transparent",
                border:
                  appliedCoupon === "FREEBELT"
                    ? "1.5px solid #111111"
                    : "1px solid rgba(0, 0, 0, 0.12)",
                cursor: "pointer",
                userSelect: "none",
                transition: "all 0.2s ease",
              }}
            >
              <div
                style={{
                  width: "32px",
                  height: "32px",
                  borderRadius: "999px",
                  backgroundColor: "#000000",
                  color: "#FFFFFF",
                  fontSize: "8.5px",
                  fontWeight: "700",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  letterSpacing: "0.04em",
                }}
              >
                GET
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <p
                  style={{
                    fontSize: "10.5px",
                    fontWeight: "700",
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    margin: 0,
                    color: "#111111",
                  }}
                >
                  FREE ACCESSORY
                </p>
                <p
                  style={{
                    fontSize: "9px",
                    color: "#666666",
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    margin: "2px 0 0 0",
                  }}
                >
                  {appliedCoupon === "FREEBELT" ? (
                    <span style={{ color: "#111111", fontWeight: "700" }}>APPLIED ✓</span>
                  ) : (
                    "CODE: FREEBELT"
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons: Add To Cart, Wishlist & Buy It Now */}
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={isOutOfStock || cartState !== "idle"}
              style={{
                flex: 1,
                minWidth: 0,
                height: "48px",
                border: isOutOfStock ? "1.5px solid #E4E4E7" : "1.5px solid #111111",
                backgroundColor: isOutOfStock
                  ? "#F4F4F5"
                  : cartState === "added"
                  ? "#111111"
                  : "transparent",
                color: isOutOfStock
                  ? "#A1A1AA"
                  : cartState === "added"
                  ? "#FFFFFF"
                  : "#111111",
                fontSize: "12px",
                fontWeight: "600",
                textTransform: "uppercase",
                letterSpacing: "0.18em",
                cursor: isOutOfStock
                  ? "not-allowed"
                  : cartState === "adding"
                  ? "not-allowed"
                  : "pointer",
                transition: "all 0.2s ease",
              }}
              onMouseEnter={(e) => {
                if (!isOutOfStock && cartState === "idle") {
                  e.currentTarget.style.backgroundColor = "#111111";
                  e.currentTarget.style.color = "#FFFFFF";
                }
              }}
              onMouseLeave={(e) => {
                if (!isOutOfStock && cartState === "idle") {
                  e.currentTarget.style.backgroundColor = "transparent";
                  e.currentTarget.style.color = "#111111";
                }
              }}
            >
              {isOutOfStock
                ? "OUT OF STOCK"
                : cartState === "idle"
                ? "ADD TO CART"
                : cartState === "adding"
                ? "ADDING..."
                : "ADDED TO CART ✓"}
            </button>

            <button
              type="button"
              onClick={() => {
                const nextState = !isWishlisted;
                if (nextState) {
                  addToWishlist({
                    id: isShaker ? activeSlug : (product.id || product.slug),
                    slug: activeSlug,
                    name: selectedProductName,
                    price: product.price,
                    originalPrice: product.originalPrice,
                    image: currentImageSrc,
                    color: selectedColor,
                    size: selectedSize,
                  });
                } else {
                  if (saved) removeFromWishlist(saved.id);
                }
              }}
              title={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
              style={{
                width: "48px",
                height: "48px",
                border: "1.5px solid #111111",
                backgroundColor: isWishlisted ? "#111111" : "transparent",
                color: isWishlisted ? "#FFFFFF" : "#111111",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                flexShrink: 0,
                transition: "all 0.2s ease",
              }}
            >
              <Heart
                style={{
                  width: "18px",
                  height: "18px",
                  fill: isWishlisted ? "currentColor" : "none",
                }}
              />
            </button>
          </div>

        {/* BUY IT NOW Direct Purchase Button */}
        <button
          type="button"
          onClick={handleBuyNow}
          disabled={isOutOfStock}
          style={{
            width: "100%",
            height: "48px",
            backgroundColor: isOutOfStock ? "#E4E4E7" : "#000000",
            color: isOutOfStock ? "#9CA3AF" : "#FFFFFF",
            border: isOutOfStock ? "1.5px solid #E4E4E7" : "1.5px solid #000000",
            fontSize: "12px",
            fontWeight: "700",
            textTransform: "uppercase",
            letterSpacing: "0.18em",
            cursor: isOutOfStock ? "not-allowed" : "pointer",
            transition: "all 0.2s ease",
            boxShadow: isOutOfStock ? "none" : "0 2px 8px rgba(0, 0, 0, 0.08)",
          }}
          onMouseEnter={(e) => {
            if (!isOutOfStock) {
              e.currentTarget.style.backgroundColor = "#222222";
              e.currentTarget.style.borderColor = "#222222";
            }
          }}
          onMouseLeave={(e) => {
            if (!isOutOfStock) {
              e.currentTarget.style.backgroundColor = "#000000";
              e.currentTarget.style.borderColor = "#000000";
            }
          }}
        >
          {isOutOfStock ? "OUT OF STOCK" : "BUY IT NOW"}
        </button>

        {/* Social Proof Sold Today Bar */}
        {(showDefaultSocialProof || product.socialProofText) && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: "4px 0",
          }}
        >
            <div style={{ display: "flex", alignItems: "center" }}>
              {[
                "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=60&auto=format&fit=crop&q=80",
                "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&auto=format&fit=crop&q=80",
                "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=60&auto=format&fit=crop&q=80",
              ].map((src, i) => (
                <img
                  key={i}
                  src={src}
                  alt="Customer"
                  style={{
                    width: "22px",
                    height: "22px",
                    borderRadius: "999px",
                    border: "1.5px solid #FFFFFF",
                    marginLeft: i > 0 ? "-6px" : "0",
                    objectFit: "cover",
                  }}
                />
              ))}
            </div>
            <p
              style={{
                fontSize: "10.5px",
                fontWeight: "600",
                color: "#111111",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                margin: 0,
              }}
            >
              {product.socialProofText || (
                <>
                  1,238+ SOLD TODAY{" "}
                  <span
                    style={{
                      fontWeight: "400",
                      color: "#888888",
                      letterSpacing: "0.06em",
                    }}
                  >
                    • LOVED BY THE COMMUNITY
                  </span>
                </>
              )}
            </p>
          </div>
        )}
        </div>

        {/* Product Details Section */}
        <div
          style={{
            borderTop: "1px solid rgba(0, 0, 0, 0.08)",
            paddingTop: "20px",
          }}
        >
          <h2
            style={{
              fontSize: "13px",
              fontWeight: "700",
              textTransform: "uppercase",
              letterSpacing: "0.12em",
              color: "#111111",
              margin: "0 0 10px 0",
            }}
          >
            PRODUCT DETAILS
          </h2>
          <p
            style={{
              fontSize: "13px",
              lineHeight: "1.75",
              color: "#4A4A4A",
              margin: "0 0 12px 0",
            }}
          >
            {product.detailsBody}
          </p>

          {/* Bullet points */}
          <ul
            style={{
              listStyle: "none",
              padding: 0,
              margin: 0,
              display: "flex",
              flexDirection: "column",
              gap: "6px",
            }}
          >
            {(product.specifications || [
              "Precision engineered aerospace grade build",
              "Custom ergonomic balance & reinforced structure",
              "Laser-etched insignia with matte satin finish",
              "Lab tested & verified for heavy duty daily use",
            ]).map((spec, i) => (
              <li
                key={i}
                style={{
                  fontSize: "12.5px",
                  color: "#4A4A4A",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  lineHeight: "1.5",
                }}
              >
                <span
                  style={{
                    width: "4px",
                    height: "4px",
                    borderRadius: "999px",
                    backgroundColor: "#111111",
                    flexShrink: 0,
                  }}
                />
                {spec}
              </li>
            ))}
          </ul>
        </div>

        {/* Secondary Accordions */}
        <div style={{ borderTop: "1px solid rgba(0, 0, 0, 0.08)" }}>
          {/* Details & Care */}
          {product.careNotes.length > 0 && <div style={{ borderBottom: "1px solid rgba(0, 0, 0, 0.08)" }}>
            <button
              type="button"
              onClick={() => setActiveAccordion(activeAccordion === "care" ? null : "care")}
              style={{
                display: "flex",
                width: "100%",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "14px 0",
                background: "none",
                border: "none",
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: "600",
                  textTransform: "uppercase",
                  letterSpacing: "0.12em",
                  color: "#111111",
                }}
              >
                DETAILS &amp; CARE
              </span>
              <span
                style={{
                  fontSize: "16px",
                  fontWeight: "300",
                  color: "#111111",
                  lineHeight: "1",
                }}
              >
                {activeAccordion === "care" ? "−" : "+"}
              </span>
            </button>
            {activeAccordion === "care" && (
              <div style={{ paddingBottom: "14px" }}>
                <ul
                  style={{
                    paddingLeft: "18px",
                    margin: 0,
                    display: "flex",
                    flexDirection: "column",
                    gap: "6px",
                    fontSize: "12.5px",
                    color: "#4A4A4A",
                    lineHeight: "1.6",
                  }}
                >
                  {product.careNotes.map((note, index) => (
                    <li key={index}>{note}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>}

          {/* Shipping & Payment */}
          <div style={{ borderBottom: "1px solid rgba(0, 0, 0, 0.08)" }}>
            <button
              type="button"
              onClick={() =>
                setActiveAccordion(activeAccordion === "shipping" ? null : "shipping")
              }
              style={{
                display: "flex",
                width: "100%",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "14px 0",
                background: "none",
                border: "none",
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: "600",
                  textTransform: "uppercase",
                  letterSpacing: "0.12em",
                  color: "#111111",
                }}
              >
                SHIPPING &amp; PAYMENT
              </span>
              <span
                style={{
                  fontSize: "16px",
                  fontWeight: "300",
                  color: "#111111",
                  lineHeight: "1",
                }}
              >
                {activeAccordion === "shipping" ? "−" : "+"}
              </span>
            </button>
            {activeAccordion === "shipping" && (
              <div style={{ paddingBottom: "14px" }}>
                <ul
                  style={{
                    paddingLeft: "18px",
                    margin: 0,
                    display: "flex",
                    flexDirection: "column",
                    gap: "6px",
                    fontSize: "12.5px",
                    color: "#4A4A4A",
                    lineHeight: "1.6",
                  }}
                >
                  {product.shippingNotes.map((note, index) => (
                    <li key={index}>{note}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

      </div>
    </aside>
  );
}
