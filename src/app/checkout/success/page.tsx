"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";
import { Skeleton } from "@/components/ui/skeleton";
import {
  CheckCircle2,
  ArrowRight,
  Copy,
  Check,
  Truck,
  PackageCheck,
  Mail,
} from "lucide-react";
import { CartIcon } from "@/components/ui/cart-icon";
import Link from "next/link";
import { useCart } from "@/context/CartContext";

type OrderItemDetail = {
  id: string;
  quantity: number;
  unitPrice: number;
  product?: {
    name: string;
    mainImage?: string;
    price?: string;
  };
};

type OrderDetail = {
  id: string;
  total: number;
  status: string;
  shippingAddress?: string;
  createdAt?: string;
  items?: OrderItemDetail[];
};

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

function CheckoutSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");
  const { clearCart } = useCart();

  const [copied, setCopied] = useState(false);
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loadingOrder, setLoadingOrder] = useState(false);

  useEffect(() => {
    // Clear cart once landing on success page
    clearCart();
  }, [clearCart]);

  useEffect(() => {
    if (!orderId) return;

    let isMounted = true;
    setLoadingOrder(true);

    fetch(`/api/orders/${orderId}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (isMounted && data?.success && data?.data) {
          setOrder(data.data);
        }
      })
      .catch(() => {
        // Fallback silently to basic orderId display
      })
      .finally(() => {
        if (isMounted) setLoadingOrder(false);
      });

    return () => {
      isMounted = false;
    };
  }, [orderId]);

  const displayOrderRef = orderId
    ? `#${orderId.slice(-8).toUpperCase()}`
    : "#FAV-" + Math.floor(100000 + Math.random() * 900000);

  const handleCopy = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(orderId || displayOrderRef);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      style={{
        width: "100%",
        maxWidth: "600px",
        margin: "0 auto",
        backgroundColor: "#ffffff",
        borderRadius: "16px",
        border: "1px solid #e4e4e7",
        boxShadow: "0 20px 45px -15px rgba(0, 0, 0, 0.07), 0 0 1px 1px rgba(0,0,0,0.02)",
        padding: "44px 32px",
        textAlign: "center",
        boxSizing: "border-box",
      }}
    >
      {/* Animated / Soft Glowing Green Success Badge */}
      <div
        style={{
          width: "72px",
          height: "72px",
          borderRadius: "50%",
          backgroundColor: "#ecfdf5",
          border: "1.5px solid #a7f3d0",
          color: "#059669",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          margin: "0 auto 18px auto",
          boxShadow: "0 10px 20px -5px rgba(16, 185, 129, 0.2)",
        }}
      >
        <CheckCircle2 size={38} strokeWidth={2.4} />
      </div>

      {/* Pill Badge */}
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "6px",
          backgroundColor: "#ecfdf5",
          color: "#047857",
          fontSize: "11px",
          fontWeight: 700,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
          padding: "5px 14px",
          borderRadius: "9999px",
          marginBottom: "14px",
          border: "1px solid #a7f3d0",
        }}
      >
        <span
          style={{
            width: "6px",
            height: "6px",
            borderRadius: "9999px",
            backgroundColor: "#059669",
          }}
        />
        ORDER CONFIRMED
      </span>

      {/* Main Headline */}
      <h1
        style={{
          fontSize: "26px",
          fontWeight: 800,
          textTransform: "uppercase",
          letterSpacing: "-0.01em",
          color: "#18181b",
          margin: "0 0 10px 0",
          lineHeight: 1.25,
        }}
      >
        Thank You For Your Order!
      </h1>

      {/* Subtitle */}
      <p
        style={{
          fontSize: "13.5px",
          lineHeight: "1.65",
          color: "#6b7280",
          maxWidth: "460px",
          margin: "0 auto 28px auto",
        }}
      >
        We have received your purchase and are getting your gear ready for dispatch.
        A confirmation email with shipping updates has been sent to your inbox.
      </p>

      {/* Order Info Summary Box */}
      <div
        style={{
          backgroundColor: "#f9fafb",
          border: "1px solid #e5e7eb",
          borderRadius: "12px",
          padding: "20px",
          marginBottom: "28px",
          textAlign: "left",
        }}
      >
        {/* Order Reference Row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingBottom: "14px",
            borderBottom: "1px solid #e5e7eb",
          }}
        >
          <div>
            <p
              style={{
                fontSize: "10.5px",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                color: "#6b7280",
                margin: "0 0 3px 0",
              }}
            >
              Order Reference
            </p>
            <p
              style={{
                fontSize: "16px",
                fontFamily: "monospace",
                fontWeight: 700,
                color: "#111827",
                margin: 0,
                letterSpacing: "0.05em",
              }}
            >
              {displayOrderRef}
            </p>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "5px",
              padding: "6px 12px",
              borderRadius: "6px",
              border: "1px solid #d1d5db",
              backgroundColor: "#ffffff",
              fontSize: "11px",
              fontWeight: 600,
              color: copied ? "#059669" : "#374151",
              cursor: "pointer",
              transition: "all 0.15s ease",
            }}
          >
            {copied ? (
              <>
                <Check size={13} />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy size={13} />
                <span>Copy ID</span>
              </>
            )}
          </button>
        </div>

        {/* Status & Delivery Details */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "14px",
            paddingTop: "14px",
            fontSize: "12.5px",
          }}
        >
          <div>
            <span
              style={{
                display: "block",
                fontSize: "10.5px",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: "#6b7280",
                marginBottom: "3px",
              }}
            >
              Status
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
              <span
                style={{
                  width: "6px",
                  height: "6px",
                  borderRadius: "9999px",
                  backgroundColor: "#10b981",
                }}
              />
              <span style={{ fontWeight: 600, color: "#111827" }}>
                {order?.status ? order.status.toUpperCase() : "PROCESSING"}
              </span>
            </div>
          </div>

          <div>
            <span
              style={{
                display: "block",
                fontSize: "10.5px",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: "#6b7280",
                marginBottom: "3px",
              }}
            >
              Delivery Timeline
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
              <Truck size={14} style={{ color: "#6b7280" }} />
              <span style={{ fontWeight: 600, color: "#111827" }}>
                2–4 Business Days
              </span>
            </div>
          </div>
        </div>

        {/* If Order Data Loaded: Show Purchased Items / Total Paid */}
        {order && (
          <div
            style={{
              marginTop: "14px",
              paddingTop: "14px",
              borderTop: "1px dashed #e5e7eb",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <CartIcon width={14} height={14} style={{ color: "#6b7280" }} />
              <span style={{ fontSize: "12px", color: "#4b5563" }}>
                {order.items?.length || 1} {(order.items?.length || 1) === 1 ? "item" : "items"} purchased
              </span>
            </div>
            <span style={{ fontSize: "14px", fontWeight: 700, color: "#111827" }}>
              {currencyFormatter.format(order.total)}
            </span>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "10px",
          width: "100%",
        }}
      >
        <Link
          href="/profile"
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            height: "48px",
            width: "100%",
            backgroundColor: "#000000",
            color: "#ffffff",
            fontSize: "12px",
            fontWeight: 700,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            borderRadius: "6px",
            textDecoration: "none",
            boxShadow: "0 2px 6px rgba(0, 0, 0, 0.12)",
            transition: "all 0.15s ease",
            boxSizing: "border-box",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#27272a")}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#000000")}
        >
          View Order Status <ArrowRight size={14} />
        </Link>

        <Link
          href="/all-products"
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            height: "48px",
            width: "100%",
            backgroundColor: "#ffffff",
            color: "#18181b",
            border: "1.5px solid #e4e4e7",
            fontSize: "12px",
            fontWeight: 700,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            borderRadius: "6px",
            textDecoration: "none",
            transition: "all 0.15s ease",
            boxSizing: "border-box",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = "#f4f4f5";
            e.currentTarget.style.borderColor = "#d4d4d8";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = "#ffffff";
            e.currentTarget.style.borderColor = "#e4e4e7";
          }}
        >
          Continue Shopping
        </Link>
      </div>

      {/* Need Help Note */}
      <p
        style={{
          fontSize: "12px",
          color: "#9ca3af",
          margin: "24px 0 0 0",
          lineHeight: "1.5",
        }}
      >
        Have questions about your order? Reach our support team at{" "}
        <a
          href="mailto:support@favior.com"
          style={{ color: "#18181b", fontWeight: 600, textDecoration: "underline" }}
        >
          support@favior.com
        </a>
      </p>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#fafafa",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Navbar />

      <main
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "56px 16px 72px 16px",
          width: "100%",
          boxSizing: "border-box",
        }}
      >
        <Suspense
          fallback={
            <div role="status" className="w-full max-w-xl">
              <span className="sr-only">Loading order confirmation</span>
              <div aria-hidden="true" className="space-y-5 rounded-xl border border-zinc-200 bg-white p-6 sm:p-8">
                <Skeleton className="mx-auto size-12 rounded-full" />
                <Skeleton className="mx-auto h-7 w-3/5" />
                <Skeleton className="mx-auto h-4 w-4/5" />
                <div className="space-y-3 border-t border-zinc-200 pt-5">
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              </div>
            </div>
          }
        >
          <CheckoutSuccessContent />
        </Suspense>
      </main>

      <SiteFooter />
    </div>
  );
}
