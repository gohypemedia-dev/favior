"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Package,
  Truck,
  CheckCircle2,
  Clock,
  RotateCcw,
  X,
  ExternalLink,
  ChevronRight,
  AlertCircle,
  HelpCircle,
} from "lucide-react";

type OrderItem = {
  id: string;
  quantity: number;
  unitPrice: number;
  product: {
    id: string;
    name: string;
    mainImage: string | null;
    slug: string | null;
  };
};

type OrderData = {
  id: string;
  total: number;
  status: string;
  createdAt: string | Date;
  shippingAddress: string | null;
  items: OrderItem[];
};

export function OrderListClient({ initialOrders }: { initialOrders: OrderData[] }) {
  const [orders, setOrders] = useState<OrderData[]>(initialOrders);
  const [trackingOrder, setTrackingOrder] = useState<OrderData | null>(null);
  const [returningOrder, setReturningOrder] = useState<OrderData | null>(null);
  const [returnReason, setReturnReason] = useState("Size / Fit issue");
  const [returnNote, setReturnNote] = useState("");
  const [isSubmittingReturn, setIsSubmittingReturn] = useState(false);
  const [returnSuccessMsg, setReturnSuccessMsg] = useState<string | null>(null);

  // Check if eligible for 7-day return
  const isEligibleForReturn = (order: OrderData) => {
    if (order.status !== "DELIVERED") return false;
    const orderDate = new Date(order.createdAt).getTime();
    const now = Date.now();
    const daysDiff = (now - orderDate) / (1000 * 3600 * 24);
    return daysDiff <= 7;
  };

  const handleReturnSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!returningOrder) return;

    setIsSubmittingReturn(true);
    try {
      const fullReason = `${returnReason}${returnNote ? ` - ${returnNote}` : ""}`;
      const res = await fetch(`/api/orders/${returningOrder.id}/return`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: fullReason }),
      });

      const json = await res.json();
      if (res.ok && json.success) {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === returningOrder.id ? { ...o, status: "RETURNED" } : o
          )
        );
        setReturnSuccessMsg("Return request submitted. Our support team will review it and guide you through the next steps.");
        setTimeout(() => {
          setReturnSuccessMsg(null);
          setReturningOrder(null);
          setReturnNote("");
        }, 2500);
      } else {
        alert(json.error || "Failed to submit return request");
      }
    } catch {
      alert("Network error while submitting return request");
    } finally {
      setIsSubmittingReturn(false);
    }
  };

  const getTimelineSteps = (status: string) => {
    const s = status.toUpperCase();
    const isReturned = s === "RETURNED" || s === "REFUNDED";
    const isCancelled = s === "CANCELLED";

    if (isReturned) {
      return [
        { label: "Order Placed", done: true },
        { label: "Delivered", done: true },
        { label: "Return Initiated", done: true, current: true, color: "#e11d48" },
        { label: "Refund / Exchange", done: false },
      ];
    }

    if (isCancelled) {
      return [
        { label: "Order Placed", done: true },
        { label: "Cancelled", done: true, current: true, color: "#dc2626" },
      ];
    }

    const steps = [
      { label: "Confirmed", done: ["CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"].includes(s) },
      { label: "Processing", done: ["PROCESSING", "SHIPPED", "DELIVERED"].includes(s) },
      { label: "In Transit", done: ["SHIPPED", "DELIVERED"].includes(s) },
      { label: "Delivered", done: s === "DELIVERED" },
    ];

    return steps;
  };

  return (
    <>
      <div style={{ display: "flex", flexDirection: "column", gap: "32px" }}>
        {orders.map((order) => {
          const eligibleForReturn = isEligibleForReturn(order);
          const isDelivered = order.status === "DELIVERED";
          const isReturned = order.status === "RETURNED";

          return (
            <div
              key={order.id}
              style={{
                border: "1px solid #f4f4f5",
                backgroundColor: "#ffffff",
                padding: "24px",
                display: "flex",
                flexDirection: "column",
                gap: "24px",
                borderRadius: "4px",
              }}
            >
              {/* Order Header */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  borderBottom: "1px solid #f4f4f5",
                  paddingBottom: "16px",
                }}
              >
                <div>
                  <p
                    style={{
                      fontSize: "12px",
                      fontWeight: "bold",
                      textTransform: "uppercase",
                      color: "#18181b",
                      letterSpacing: "0.05em",
                      margin: "0 0 8px 0",
                    }}
                  >
                    Order #{order.id.slice(-8).toUpperCase()}
                  </p>
                  <p style={{ fontSize: "11px", color: "#71717a", margin: 0 }}>
                    Placed on {new Date(order.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <div style={{ textAlign: "right" }}>
                  <p
                    style={{
                      fontSize: "15px",
                      fontWeight: "bold",
                      color: "#18181b",
                      margin: "0 0 8px 0",
                    }}
                  >
                    ₹{order.total.toLocaleString("en-IN")}
                  </p>
                  <span
                    style={{
                      fontSize: "10px",
                      textTransform: "uppercase",
                      letterSpacing: "0.1em",
                      padding: "4px 8px",
                      backgroundColor:
                        order.status === "DELIVERED"
                          ? "#ecfdf5"
                          : order.status === "RETURNED"
                          ? "#fff1f2"
                          : "#fafafa",
                      border:
                        order.status === "DELIVERED"
                          ? "1px solid #a7f3d0"
                          : order.status === "RETURNED"
                          ? "1px solid #fecdd3"
                          : "1px solid #e4e4e7",
                      color:
                        order.status === "DELIVERED"
                          ? "#047857"
                          : order.status === "RETURNED"
                          ? "#e11d48"
                          : "#18181b",
                      fontWeight: 700,
                      borderRadius: "2px",
                    }}
                  >
                    {order.status}
                  </span>
                </div>
              </div>

              {/* Order Items */}
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                {order.items.map((item) => (
                  <div key={item.id} style={{ display: "flex", gap: "16px", alignItems: "center" }}>
                    {item.product.mainImage ? (
                      <img
                        src={item.product.mainImage}
                        alt={item.product.name}
                        style={{
                          width: "80px",
                          height: "80px",
                          objectFit: "contain",
                          backgroundColor: "#fafafa",
                          border: "1px solid #f4f4f5",
                          borderRadius: "4px",
                          padding: "6px",
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          width: "80px",
                          height: "80px",
                          backgroundColor: "#fafafa",
                          border: "1px solid #f4f4f5",
                        }}
                      />
                    )}
                    <div style={{ flex: 1 }}>
                      <p
                        style={{
                          fontSize: "14px",
                          fontWeight: "600",
                          color: "#18181b",
                          margin: "0 0 4px 0",
                        }}
                      >
                        {item.product.name}
                      </p>
                      <p style={{ fontSize: "12px", color: "#71717a", margin: "0 0 8px 0" }}>
                        Qty: {item.quantity} | ₹{item.unitPrice.toFixed(0)} each
                      </p>
                    </div>
                  </div>
                ))}

                {/* Free Accessory Note if present */}
                {order.shippingAddress?.includes("[Accessory:") && (
                  <div
                    style={{
                      display: "flex",
                      gap: "14px",
                      alignItems: "center",
                      backgroundColor: "#f0fdf4",
                      border: "1px dashed #16a34a",
                      padding: "12px",
                      borderRadius: "4px",
                    }}
                  >
                    <div
                      style={{
                        width: "36px",
                        height: "36px",
                        backgroundColor: "#16a34a",
                        color: "#fff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        borderRadius: "4px",
                        fontSize: "16px",
                      }}
                    >
                      🎁
                    </div>
                    <div style={{ flex: 1 }}>
                      <p
                        style={{
                          fontSize: "12px",
                          fontWeight: "700",
                          color: "#166534",
                          margin: "0 0 2px 0",
                        }}
                      >
                        Free Promotional Accessory: Favior Weightlifting Gym Belt
                      </p>
                      <p style={{ fontSize: "11px", color: "#15803d", margin: 0 }}>
                        Free gift included with code FREEBELT • ₹0
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* 7-Day Return Policy Badge for Delivered Orders */}
              {isDelivered && (
                <div
                  style={{
                    backgroundColor: eligibleForReturn ? "#fafafa" : "#f4f4f5",
                    border: "1px solid #e4e4e7",
                    padding: "10px 14px",
                    borderRadius: "4px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    fontSize: "12px",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <RotateCcw size={14} style={{ color: eligibleForReturn ? "#16a34a" : "#71717a" }} />
                    <span style={{ color: "#18181b", fontWeight: 500 }}>
                      {eligibleForReturn
                        ? "7-Day Easy Returns Active on this order"
                        : "7-Day Return window has expired"}
                    </span>
                  </div>
                  {eligibleForReturn && (
                    <button
                      type="button"
                      onClick={() => setReturningOrder(order)}
                      style={{
                        background: "none",
                        border: "1px solid #18181b",
                        borderRadius: "2px",
                        padding: "5px 12px",
                        fontSize: "11px",
                        fontWeight: 700,
                        textTransform: "uppercase",
                        letterSpacing: "0.05em",
                        color: "#18181b",
                        cursor: "pointer",
                      }}
                    >
                      Request Return
                    </button>
                  )}
                </div>
              )}

              {isReturned && (
                <div
                  style={{
                    backgroundColor: "#fff1f2",
                    border: "1px solid #fecdd3",
                    padding: "10px 14px",
                    borderRadius: "4px",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    fontSize: "12px",
                    color: "#9f1239",
                  }}
                >
                  <RotateCcw size={14} />
                  <span>
                    Return request is in progress. Our courier agent will contact you for pickup.
                  </span>
                </div>
              )}

              {/* Action Buttons */}
              <div
                style={{
                  display: "flex",
                  gap: "12px",
                  paddingTop: "16px",
                  borderTop: "1px solid #f4f4f5",
                }}
              >
                <button
                  type="button"
                  onClick={() => setTrackingOrder(order)}
                  style={{
                    flex: 1,
                    fontSize: "11px",
                    fontWeight: "bold",
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                    padding: "12px",
                    border: "1px solid #18181b",
                    backgroundColor: "#ffffff",
                    color: "#18181b",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "6px",
                    transition: "all 0.15s ease",
                  }}
                >
                  <Truck size={14} />
                  Track Order
                </button>

                <Link
                  href={`/product/${order.items[0]?.product.slug || order.items[0]?.product.id}`}
                  style={{
                    flex: 1,
                    textAlign: "center",
                    fontSize: "11px",
                    fontWeight: "bold",
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                    padding: "12px",
                    backgroundColor: "#18181b",
                    color: "#fff",
                    textDecoration: "none",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "6px",
                  }}
                >
                  Buy Again
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* TRACK ORDER MODAL */}
      {trackingOrder && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0, 0, 0, 0.6)",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
            backdropFilter: "blur(4px)",
          }}
          onClick={() => setTrackingOrder(null)}
        >
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "8px",
              maxWidth: "520px",
              width: "100%",
              padding: "28px",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
              position: "relative",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderBottom: "1px solid #f4f4f5",
                paddingBottom: "16px",
                marginBottom: "20px",
              }}
            >
              <div>
                <h3
                  style={{
                    margin: 0,
                    fontSize: "16px",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                    color: "#18181b",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <Truck size={18} /> Order Tracking
                </h3>
                <p style={{ margin: "4px 0 0 0", fontSize: "12px", color: "#71717a" }}>
                  Tracking ID: FAV-TRK-{trackingOrder.id.slice(-8).toUpperCase()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTrackingOrder(null)}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "#71717a",
                  padding: "4px",
                }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Tracking Status Card */}
            <div
              style={{
                backgroundColor: "#fafafa",
                border: "1px solid #e4e4e7",
                borderRadius: "6px",
                padding: "16px",
                marginBottom: "24px",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <span style={{ fontSize: "11px", color: "#71717a", textTransform: "uppercase" }}>Current Status</span>
                  <p style={{ margin: "2px 0 0 0", fontSize: "15px", fontWeight: 700, color: "#18181b" }}>
                    {trackingOrder.status === "DELIVERED"
                      ? "Delivered Successfully"
                      : trackingOrder.status === "SHIPPED"
                      ? "In Transit (Out for Delivery)"
                      : trackingOrder.status === "CONFIRMED"
                      ? "Order Confirmed & Packing"
                      : trackingOrder.status === "RETURNED"
                      ? "Return Pickup Scheduled"
                      : "Order Received (Pending Verification)"}
                  </p>
                </div>
                <span
                  style={{
                    fontSize: "11px",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                    padding: "4px 10px",
                    borderRadius: "4px",
                    backgroundColor: trackingOrder.status === "DELIVERED" ? "#ecfdf5" : "#eff6ff",
                    color: trackingOrder.status === "DELIVERED" ? "#047857" : "#1d4ed8",
                  }}
                >
                  {trackingOrder.status}
                </span>
              </div>
            </div>

            {/* Progress Stepper */}
            <div style={{ marginBottom: "28px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", position: "relative" }}>
                {getTimelineSteps(trackingOrder.status).map((step, idx, arr) => (
                  <div
                    key={step.label}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      textAlign: "center",
                      flex: 1,
                      position: "relative",
                      zIndex: 1,
                    }}
                  >
                    <div
                      style={{
                        width: "30px",
                        height: "30px",
                        borderRadius: "50%",
                        backgroundColor: step.done ? "#18181b" : "#f4f4f5",
                        border: step.done ? "2px solid #18181b" : "2px solid #e4e4e7",
                        color: step.done ? "#ffffff" : "#a1a1aa",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "12px",
                        fontWeight: 700,
                        marginBottom: "8px",
                      }}
                    >
                      {step.done ? <CheckCircle2 size={16} /> : idx + 1}
                    </div>
                    <span
                      style={{
                        fontSize: "11px",
                        fontWeight: step.done ? 700 : 500,
                        color: step.done ? "#18181b" : "#71717a",
                        textTransform: "uppercase",
                        letterSpacing: "0.05em",
                      }}
                    >
                      {step.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Destination Address */}
            <div style={{ borderTop: "1px solid #f4f4f5", paddingTop: "16px", fontSize: "12px", color: "#52525b" }}>
              <p style={{ margin: "0 0 4px 0", fontWeight: 700, color: "#18181b", textTransform: "uppercase", fontSize: "11px" }}>
                Delivery Destination:
              </p>
              <p style={{ margin: 0, lineHeight: "1.5" }}>
                {trackingOrder.shippingAddress?.replace(/\[[^\]]+\]/g, "").trim() || "Customer Address"}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setTrackingOrder(null)}
              style={{
                width: "100%",
                marginTop: "20px",
                backgroundColor: "#18181b",
                color: "#ffffff",
                padding: "12px",
                fontSize: "11px",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              Close Tracking Details
            </button>
          </div>
        </div>
      )}

      {/* 7-DAY RETURN REQUEST MODAL */}
      {returningOrder && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0, 0, 0, 0.6)",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
            backdropFilter: "blur(4px)",
          }}
          onClick={() => setReturningOrder(null)}
        >
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "8px",
              maxWidth: "500px",
              width: "100%",
              padding: "28px",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
              position: "relative",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderBottom: "1px solid #f4f4f5",
                paddingBottom: "16px",
                marginBottom: "20px",
              }}
            >
              <div>
                <h3
                  style={{
                    margin: 0,
                    fontSize: "16px",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                    color: "#18181b",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <RotateCcw size={18} /> 7-Day Easy Return Request
                </h3>
                <p style={{ margin: "4px 0 0 0", fontSize: "12px", color: "#71717a" }}>
                  Order #{returningOrder.id.slice(-8).toUpperCase()} • Delivered
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReturningOrder(null)}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "#71717a",
                  padding: "4px",
                }}
              >
                <X size={20} />
              </button>
            </div>

            {returnSuccessMsg ? (
              <div
                style={{
                  backgroundColor: "#ecfdf5",
                  border: "1px solid #a7f3d0",
                  padding: "20px",
                  borderRadius: "6px",
                  textAlign: "center",
                  color: "#065f46",
                }}
              >
                <CheckCircle2 size={32} style={{ margin: "0 auto 8px auto", color: "#059669" }} />
                <p style={{ fontWeight: 700, fontSize: "14px", margin: "0 0 4px 0" }}>
                  Return Requested
                </p>
                <p style={{ fontSize: "12px", margin: 0 }}>
                  {returnSuccessMsg}
                </p>
              </div>
            ) : (
              <form onSubmit={handleReturnSubmit}>
                {/* 7 Days Policy Promise */}
                <div
                  style={{
                    backgroundColor: "#fafafa",
                    border: "1px solid #e4e4e7",
                    borderRadius: "4px",
                    padding: "12px 14px",
                    marginBottom: "18px",
                    fontSize: "12px",
                    color: "#52525b",
                    lineHeight: "1.5",
                  }}
                >
                  <strong style={{ color: "#18181b" }}>Favior 7-Day Return Promise:</strong> You can return unused items in their original packaging with tags intact. Pickup is 100% free.
                </div>

                {/* Reason Selection */}
                <div style={{ marginBottom: "16px" }}>
                  <label
                    style={{
                      display: "block",
                      fontSize: "11px",
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      color: "#18181b",
                      marginBottom: "6px",
                    }}
                  >
                    Reason for Return
                  </label>
                  <select
                    value={returnReason}
                    onChange={(e) => setReturnReason(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "10px",
                      border: "1px solid #e4e4e7",
                      borderRadius: "4px",
                      fontSize: "13px",
                      backgroundColor: "#ffffff",
                      outline: "none",
                    }}
                  >
                    <option value="Size / Fit issue">Size / Fit issue</option>
                    <option value="Item defective or damaged">Item defective or damaged</option>
                    <option value="Received wrong item or color">Received wrong item or color</option>
                    <option value="Quality not as expected">Quality not as expected</option>
                    <option value="Changed mind / Don't need it">Changed mind / Don&apos;t need it</option>
                  </select>
                </div>

                {/* Additional Note */}
                <div style={{ marginBottom: "20px" }}>
                  <label
                    style={{
                      display: "block",
                      fontSize: "11px",
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      color: "#18181b",
                      marginBottom: "6px",
                    }}
                  >
                    Additional Details (Optional)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Provide any details to help our inspection team..."
                    value={returnNote}
                    onChange={(e) => setReturnNote(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "10px",
                      border: "1px solid #e4e4e7",
                      borderRadius: "4px",
                      fontSize: "13px",
                      outline: "none",
                      boxSizing: "border-box",
                      resize: "vertical",
                    }}
                  />
                </div>

                {/* Buttons */}
                <div style={{ display: "flex", gap: "10px" }}>
                  <button
                    type="button"
                    onClick={() => setReturningOrder(null)}
                    style={{
                      flex: 1,
                      padding: "12px",
                      border: "1px solid #e4e4e7",
                      backgroundColor: "transparent",
                      color: "#18181b",
                      fontSize: "11px",
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      borderRadius: "4px",
                      cursor: "pointer",
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingReturn}
                    style={{
                      flex: 1,
                      padding: "12px",
                      backgroundColor: "#18181b",
                      color: "#ffffff",
                      fontSize: "11px",
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      border: "none",
                      borderRadius: "4px",
                      cursor: isSubmittingReturn ? "not-allowed" : "pointer",
                      opacity: isSubmittingReturn ? 0.7 : 1,
                    }}
                  >
                    {isSubmittingReturn ? "Submitting..." : "Confirm Return"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
