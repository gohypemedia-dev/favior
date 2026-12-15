"use client";

import { formatCapacity } from "@/lib/format-capacity";
import { formatINR } from "@/lib/format-price";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { getShakerProductHref, isShakerCatalogSlug, isShakerVariantSlug } from "@/lib/shaker-product";
import { getFitnessProductDetails } from "@/lib/fitness-product-details";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Plus,
  Minus,
  Trash2,
  ArrowRight,
  ShieldCheck,
  Truck,
  RotateCcw,
  CheckCircle2,
  Lock,
  Tag,
  Gift,
} from "lucide-react";
import { CartIcon } from "@/components/ui/cart-icon";
import { useCart, formatPrice } from "@/context/CartContext";

export function SideCartDrawer() {
  const [quickAddItems, setQuickAddItems] = useState<Array<{
    id: string;
    slug: string;
    name: string;
    price: string;
    image: string;
    color: string;
    size: string;
    maxStock?: number;
  }>>([]);

  useEffect(() => {
    fetch("/api/products")
      .then((res) => res.json())
      .then((json) => {
        if (json.success && Array.isArray(json.data)) {
          setQuickAddItems(
            json.data
              .filter((p: any) => !isShakerCatalogSlug(p.slug) && (typeof p.quantity !== "number" || p.quantity > 0))
              .slice(0, 2)
              .map((p: any) => ({
                id: p.id,
                slug: p.slug,
                name: p.name,
                price: formatINR(p.price),
                image: p.mainImage,
                color: "Standard",
                size: "Standard",
                maxStock: typeof p.quantity === "number" ? p.quantity : undefined,
                ...getFitnessProductDetails(p.slug)?.card,
              }))
          );
        }
      })
      .catch(() => {});
  }, []);

  const {
    cart,
    isOpen,
    closeCart,
    removeFromCart,
    updateQuantity,
    totalItems,
    subtotal,
    freeShippingThreshold,
    shippingRemaining,
    freeShippingProgress,
    addToCart,
    currencySymbol,
    appliedCoupon,
    discountAmount,
    freeAccessory,
    removeCoupon,
    stockWarning,
    clearStockWarning,
  } = useCart();

  const [isCheckingOut, setIsCheckingOut] = useState(false);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        closeCart();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, closeCart]);

  const handleCheckout = () => {
    closeCart();
    window.location.href = "/checkout";
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop Blur Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: "rgba(0, 0, 0, 0.65)",
              backdropFilter: "blur(4px)",
              WebkitBackdropFilter: "blur(4px)",
              zIndex: 99998,
            }}
            onClick={closeCart}
            aria-hidden="true"
          />

          {/* Side Drawer Panel */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            style={{
              position: "fixed",
              top: 0,
              right: 0,
              bottom: 0,
              width: "100%",
              maxWidth: "460px",
              backgroundColor: "#ffffff",
              color: "#111111",
              zIndex: 99999,
              display: "flex",
              flexDirection: "column",
              height: "100vh",
              boxShadow: "-10px 0 40px rgba(0,0,0,0.2)",
              borderLeft: "1px solid #e5e5e5",
            }}
            role="dialog"
            aria-modal="true"
            aria-label="Cart"
          >
            {/* Drawer Header */}
            <div
              style={{
                padding: "20px 24px 16px 24px",
                borderBottom: "1px solid #eeeeee",
                backgroundColor: "#ffffff",
                display: "flex",
                flexDirection: "column",
                gap: "12px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <CartIcon style={{ width: "20px", height: "20px", color: "#111111" }} />
                  <h2
                    style={{
                      fontSize: "13px",
                      fontWeight: 700,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      color: "#111111",
                      margin: 0,
                    }}
                  >
                    Cart ({totalItems})
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeCart}
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    padding: "6px",
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#666666",
                  }}
                  aria-label="Close cart drawer"
                >
                  <X style={{ width: "20px", height: "20px" }} />
                </button>
              </div>

              {/* Free Shipping Progress Indicator */}
              <div
                style={{
                  backgroundColor: "#f8f8f8",
                  padding: "12px 14px",
                  borderRadius: "8px",
                  border: "1px solid #eaeaea",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    fontSize: "12px",
                    fontWeight: 500,
                    marginBottom: "8px",
                  }}
                >
                  {subtotal >= freeShippingThreshold ? (
                    <span
                      style={{
                        color: "#047857",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        fontWeight: 600,
                      }}
                    >
                      <CheckCircle2 style={{ width: "14px", height: "14px" }} /> You qualify for free shipping!
                    </span>
                  ) : (
                    <span style={{ color: "#444444" }}>
                      Add{" "}
                      <strong style={{ color: "#111111", fontWeight: 700 }}>
                        {formatPrice(shippingRemaining, currencySymbol)}
                      </strong>{" "}
                      more to unlock <strong style={{ color: "#111111", fontWeight: 700 }}>FREE Shipping</strong>
                    </span>
                  )}
                  <span style={{ fontSize: "11px", color: "#666666" }}>
                    {Math.round(freeShippingProgress)}%
                  </span>
                </div>
                <div
                  style={{
                    width: "100%",
                    backgroundColor: "#e2e2e2",
                    height: "6px",
                    borderRadius: "999px",
                    overflow: "hidden",
                  }}
                >
                  <motion.div
                    style={{
                      height: "100%",
                      borderRadius: "999px",
                      backgroundColor:
                        subtotal >= freeShippingThreshold ? "#059669" : "#111111",
                    }}
                    initial={{ width: 0 }}
                    animate={{ width: `${freeShippingProgress}%` }}
                    transition={{ duration: 0.4 }}
                  />
                </div>
              </div>
            </div>

            {/* Drawer Body - Items List or Empty State */}
            <div
              style={{
                flex: 1,
                overflowY: "auto",
                padding: "20px 24px",
                display: "flex",
                flexDirection: "column",
                gap: "20px",
              }}
            >
              {stockWarning && (
                <div
                  style={{
                    backgroundColor: "#FEF2F2",
                    border: "1px solid #FECACA",
                    color: "#B91C1C",
                    padding: "10px 12px",
                    borderRadius: "6px",
                    fontSize: "12px",
                    fontWeight: 600,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "8px",
                  }}
                >
                  <span>{stockWarning}</span>
                  <button
                    type="button"
                    onClick={clearStockWarning}
                    style={{
                      background: "none",
                      border: "none",
                      color: "#B91C1C",
                      cursor: "pointer",
                      fontWeight: 700,
                      padding: "2px 4px",
                    }}
                    aria-label="Dismiss stock warning"
                  >
                    ×
                  </button>
                </div>
              )}
              {cart.length === 0 ? (
                <div
                  style={{
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    textAlign: "center",
                    padding: "40px 16px",
                  }}
                >
                  <div
                    style={{
                      width: "64px",
                      height: "64px",
                      borderRadius: "50%",
                      backgroundColor: "#f4f4f4",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#888888",
                      marginBottom: "16px",
                    }}
                  >
                    <CartIcon style={{ width: "32px", height: "32px" }} />
                  </div>
                  <h3
                    style={{
                      fontSize: "14px",
                      fontWeight: 700,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      color: "#111111",
                      marginBottom: "6px",
                    }}
                  >
                    Your cart is empty
                  </h3>
                  <p
                    style={{
                      fontSize: "12px",
                      color: "#666666",
                      marginBottom: "20px",
                      maxWidth: "260px",
                      lineHeight: "1.5",
                    }}
                  >
                    Discover our precision-engineered shakers and performance gear.
                  </p>
                  <Link
                    href="/all-products"
                    onClick={closeCart}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "8px",
                      padding: "12px 24px",
                      backgroundColor: "#111111",
                      color: "#ffffff",
                      fontSize: "11px",
                      fontWeight: 700,
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      borderRadius: "4px",
                      textDecoration: "none",
                    }}
                  >
                    Start Shopping <ArrowRight style={{ width: "14px", height: "14px" }} />
                  </Link>

                  {/* Empty state Quick Add recommendations */}
                  {quickAddItems.length > 0 && (
                  <div
                    style={{
                      width: "100%",
                      paddingTop: "24px",
                      marginTop: "32px",
                      borderTop: "1px solid #eeeeee",
                      textAlign: "left",
                    }}
                  >
                    <h4
                      style={{
                        fontSize: "11px",
                        fontWeight: 700,
                        letterSpacing: "0.1em",
                        textTransform: "uppercase",
                        color: "#666666",
                        marginBottom: "12px",
                      }}
                    >
                      Popular Selections
                    </h4>
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                      {quickAddItems.map((item) => (
                        <div
                          key={item.id}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "12px",
                            padding: "10px",
                            borderRadius: "8px",
                            border: "1px solid #eeeeee",
                            backgroundColor: "#fafafa",
                          }}
                        >
                          <div
                            style={{
                              position: "relative",
                              width: "48px",
                              height: "48px",
                              backgroundColor: "#ffffff",
                              borderRadius: "6px",
                              border: "1px solid #e5e5e5",
                              flexShrink: 0,
                              overflow: "hidden",
                            }}
                          >
                            <Image
                              src={item.image}
                              alt={formatCapacity(item.name)}
                              fill
                              sizes="48px"
                              style={{ objectFit: "contain", padding: "4px" }}
                            />
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <h5
                              style={{
                                fontSize: "12px",
                                fontWeight: 600,
                                color: "#111111",
                                margin: 0,
                                whiteSpace: "nowrap",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                              }}
                            >
                              {formatCapacity(item.name)}
                            </h5>
                            <p style={{ fontSize: "11px", color: "#666666", margin: "2px 0 0 0" }}>
                              {formatINR(item.price)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => addToCart(item)}
                            style={{
                              padding: "6px 12px",
                              backgroundColor: "#111111",
                              color: "#ffffff",
                              fontSize: "10px",
                              fontWeight: 600,
                              letterSpacing: "0.05em",
                              borderRadius: "4px",
                              border: "none",
                              cursor: "pointer",
                              flexShrink: 0,
                            }}
                          >
                            + Add
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                  )}
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      display: "flex",
                      gap: "14px",
                      alignItems: "flex-start",
                      paddingBottom: "16px",
                      borderBottom: "1px solid #f0f0f0",
                    }}
                  >
                    {/* Item Thumbnail */}
                    <div
                      style={{
                        position: "relative",
                        width: "80px",
                        height: "80px",
                        backgroundColor: "#f9f9f9",
                        borderRadius: "8px",
                        border: "1px solid #e5e5e5",
                        flexShrink: 0,
                        overflow: "hidden",
                      }}
                    >
                      <Image
                        src={item.image}
                        alt={formatCapacity(item.name)}
                        fill
                        sizes="80px"
                        style={{ objectFit: "contain", padding: "6px" }}
                      />
                    </div>

                    {/* Item Info */}
                    <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: "4px" }}>
                      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "8px" }}>
                        <Link
                          href={item.size && isShakerVariantSlug(item.productId)
                            ? getShakerProductHref(item.size)
                            : "/products/" + (item.slug || item.productId)}
                          onClick={closeCart}
                          style={{
                            fontSize: "12px",
                            fontWeight: 600,
                            color: "#111111",
                            textDecoration: "none",
                            lineHeight: "1.4",
                            flex: 1,
                          }}
                        >
                          {formatCapacity(item.name)}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          style={{
                            background: "none",
                            border: "none",
                            cursor: "pointer",
                            padding: "2px",
                            color: "#aaaaaa",
                          }}
                          title="Remove item"
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 style={{ width: "14px", height: "14px" }} />
                        </button>
                      </div>

                      {/* Variant Tags */}
                      {(item.color || item.size) && (
                        <div style={{ display: "flex", gap: "6px", fontSize: "11px", color: "#666666" }}>
                          {item.color && (
                            <span style={{ backgroundColor: "#f0f0f0", padding: "2px 6px", borderRadius: "4px" }}>
                              {item.color}
                            </span>
                          )}
                          {item.size && (
                            <span style={{ backgroundColor: "#f0f0f0", padding: "2px 6px", borderRadius: "4px" }}>
                              {formatCapacity(item.size)}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Pricing & Stepper Controls */}
                      <div style={{ marginTop: "6px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        {/* Quantity Stepper */}
                        <div
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            border: "1px solid #dcdcdc",
                            borderRadius: "4px",
                            backgroundColor: "#fafafa",
                            overflow: "hidden",
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, -1)}
                            style={{
                              width: "28px",
                              height: "28px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              background: "none",
                              border: "none",
                              cursor: "pointer",
                              color: "#444444",
                            }}
                            aria-label="Decrease quantity"
                          >
                            <Minus style={{ width: "12px", height: "12px" }} />
                          </button>
                          <span
                            style={{
                              width: "32px",
                              textAlign: "center",
                              fontSize: "12px",
                              fontWeight: 600,
                              color: "#111111",
                            }}
                          >
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, 1)}
                            disabled={
                              typeof item.maxStock === "number" &&
                              item.quantity >= item.maxStock
                            }
                            style={{
                              width: "28px",
                              height: "28px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              background: "none",
                              border: "none",
                              cursor:
                                typeof item.maxStock === "number" &&
                                item.quantity >= item.maxStock
                                  ? "not-allowed"
                                  : "pointer",
                              color:
                                typeof item.maxStock === "number" &&
                                item.quantity >= item.maxStock
                                  ? "#cccccc"
                                  : "#444444",
                            }}
                            aria-label="Increase quantity"
                          >
                            <Plus style={{ width: "12px", height: "12px" }} />
                          </button>
                        </div>

                        {/* Total Item Price */}
                        <div style={{ textAlign: "right" }}>
                          <span style={{ fontSize: "13px", fontWeight: 700, color: "#111111" }}>
                            {formatPrice(item.numericPrice * item.quantity, currencySymbol)}
                          </span>
                          {item.originalPrice && (
                            <div style={{ fontSize: "11px", color: "#999999", textDecoration: "line-through" }}>
                              {item.originalPrice}
                            </div>
                          )}
                        </div>
                      </div>
                      {typeof item.maxStock === "number" && item.maxStock <= 0 && (
                        <span style={{ fontSize: "11px", fontWeight: 600, color: "#B91C1C" }}>
                          Out of stock — please remove this item
                        </span>
                      )}
                      {typeof item.maxStock === "number" &&
                        item.maxStock > 0 &&
                        item.quantity >= item.maxStock && (
                          <span style={{ fontSize: "11px", fontWeight: 500, color: "#B45309" }}>
                            Max available stock reached ({item.maxStock})
                          </span>
                        )}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Drawer Footer (Sticky at Bottom) */}
            {cart.length > 0 && (
              <div
                style={{
                  borderTop: "1px solid #eeeeee",
                  padding: "20px 24px",
                  backgroundColor: "#ffffff",
                  display: "flex",
                  flexDirection: "column",
                  gap: "14px",
                }}
              >
                {/* Calculation Summary */}
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "6px",
                  }}
                >
                  {/* Coupon & Free Accessory Pill in Drawer */}
                  {appliedCoupon && (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        backgroundColor: "#f4f4f5",
                        border: "1px dashed #18181b",
                        padding: "8px 12px",
                        borderRadius: "4px",
                        marginBottom: "4px",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        {appliedCoupon === "FREEBELT" ? (
                          <Gift style={{ width: "13px", height: "13px", color: "#16a34a" }} />
                        ) : (
                          <Tag style={{ width: "13px", height: "13px", color: "#18181b" }} />
                        )}
                        <div>
                          <span style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase" }}>
                            {appliedCoupon}
                          </span>
                          <span style={{ fontSize: "10.5px", color: "#16a34a", marginLeft: "6px", fontWeight: 600 }}>
                            {appliedCoupon === "SAVE300" ? "-₹300 OFF" : "Free Accessory Unlocked"}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={removeCoupon}
                        style={{
                          background: "none",
                          border: "none",
                          color: "#888888",
                          cursor: "pointer",
                          padding: 0,
                        }}
                        title="Remove coupon"
                      >
                        <X style={{ width: "12px", height: "12px" }} />
                      </button>
                    </div>
                  )}

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                    <span style={{ fontSize: "13px", color: "#666666" }}>Items Subtotal</span>
                    <span style={{ fontSize: "14px", fontWeight: 600, color: "#111111" }}>
                      {formatPrice(subtotal, currencySymbol)}
                    </span>
                  </div>

                  {discountAmount > 0 && (
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", color: "#16a34a" }}>
                      <span style={{ fontSize: "13px", fontWeight: 600 }}>Coupon ({appliedCoupon})</span>
                      <span style={{ fontSize: "14px", fontWeight: 700 }}>
                        -{formatPrice(discountAmount, currencySymbol)}
                      </span>
                    </div>
                  )}

                  {freeAccessory && (
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", color: "#059669" }}>
                      <span style={{ fontSize: "13px", fontWeight: 600 }}>Bonus Gym Belt</span>
                      <span style={{ fontSize: "14px", fontWeight: 700 }}>FREE</span>
                    </div>
                  )}

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", paddingTop: "4px", borderTop: "1px solid #f0f0f0" }}>
                    <span style={{ fontSize: "14px", fontWeight: 700, color: "#111111" }}>Estimated Total</span>
                    <span style={{ fontSize: "16px", fontWeight: 800, color: "#111111" }}>
                      {formatPrice(Math.max(0, subtotal - discountAmount), currencySymbol)}
                    </span>
                  </div>

                  <p style={{ fontSize: "11px", color: "#666666", margin: "2px 0 0 0", lineHeight: "1.4" }}>
                    Taxes and shipping calculated at checkout.
                  </p>
                </div>

                {/* Action Buttons */}
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  <button
                    type="button"
                    onClick={handleCheckout}
                    disabled={isCheckingOut}
                    style={{
                      width: "100%",
                      padding: "14px",
                      backgroundColor: "#111111",
                      color: "#ffffff",
                      fontSize: "12px",
                      fontWeight: 700,
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      borderRadius: "4px",
                      border: "none",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "8px",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                    }}
                  >
                    <Lock style={{ width: "14px", height: "14px" }} />
                    {isCheckingOut ? "REDIRECTING..." : "PROCEED TO CHECKOUT"}
                  </button>

                  <button
                    type="button"
                    onClick={closeCart}
                    style={{
                      width: "100%",
                      padding: "8px",
                      backgroundColor: "transparent",
                      color: "#666666",
                      fontSize: "11px",
                      fontWeight: 600,
                      letterSpacing: "0.05em",
                      textTransform: "uppercase",
                      border: "none",
                      cursor: "pointer",
                    }}
                  >
                    Continue Shopping
                  </button>
                </div>

                {/* Trust Badges */}
                <div
                  style={{
                    paddingTop: "10px",
                    borderTop: "1px solid #f0f0f0",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-around",
                    fontSize: "10px",
                    color: "#666666",
                  }}
                >
                  <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                    <ShieldCheck style={{ width: "14px", height: "14px", color: "#333333" }} /> 256-Bit SSL
                  </span>
                  <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                    <Truck style={{ width: "14px", height: "14px", color: "#333333" }} /> Fast Shipping
                  </span>
                  <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                    <RotateCcw style={{ width: "14px", height: "14px", color: "#333333" }} /> Easy Returns
                  </span>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
