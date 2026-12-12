"use client";

import React, { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import { useCart, formatPrice } from "@/context/CartContext";
import Image from "next/image";
import { Lock, ArrowRight, ShieldCheck, Minus, Plus, Tag, Gift, Check, X, LocateFixed } from "lucide-react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { getLoginHref } from "@/lib/auth-redirect";
import { getDeliveryLocation } from "@/lib/delivery-location";
import { readDeliveryPreference } from "@/lib/delivery-preference";
import { indianPinCodePattern } from "@/lib/pin-code";
import { usePinCodeLookup } from "@/lib/use-pin-code-lookup";
import { createAddress, listDeliveryAddresses } from "@/lib/server/actions/address.actions";

const checkoutDraftKey = "favior_checkout_sign_in_draft";
const shippingLoginHref = getLoginHref("/checkout#shipping-information");

// A custom hook to track mobile viewport
function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    handleResize(); // Check initially
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);
  return isMobile;
}

export default function CheckoutPage() {
  const {
    cart,
    subtotal,
    currencySymbol,
    freeShippingThreshold,
    updateQuantity,
    appliedCoupon,
    discountAmount,
    freeAccessory,
    applyCoupon,
    removeCoupon,
  } = useCart();
  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingAddress, setIsSavingAddress] = useState(false);
  const [addressFeedback, setAddressFeedback] = useState<{ saved: boolean; text: string } | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationMessage, setLocationMessage] = useState("");
  const { lookup: lookupPinCode, message: pinCodeMessage } = usePinCodeLookup();
  const [error, setError] = useState<string | null>(null);
  const isMobile = useIsMobile();
  
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    phone: "",
  });

  const { data: sessionData, isPending } = authClient.useSession();
  const hasCartItems = cart.length > 0;

  useEffect(() => {
    let active = true;
    try {
      const draft = sessionStorage.getItem(checkoutDraftKey);
      if (draft) {
        sessionStorage.removeItem(checkoutDraftKey);
        setFormData(JSON.parse(draft));
        return;
      }
      const delivery = readDeliveryPreference();
      if (delivery) {
        setFormData((prev) => ({ ...prev, zipCode: delivery.pin, city: delivery.city, state: delivery.state }));
        if (delivery.addressId) {
          void listDeliveryAddresses().then((addresses) => {
            const address = addresses?.find(({ id }) => id === delivery.addressId);
            if (!active || !address) return;
            setFormData((prev) => prev.address || prev.zipCode !== delivery.pin || prev.city !== delivery.city || prev.state !== delivery.state ? prev : {
              ...prev,
              address: [address.address1, address.address2].filter(Boolean).join(", "),
            });
          }).catch(() => {});
        }
      }
    } catch {
      // Checkout also works when browser storage is unavailable.
    }
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!hasCartItems || isPending) return;
    const section = window.location.hash.slice(1);
    if (section === "shipping-information" || section === "place-order") {
      document.getElementById(section)?.scrollIntoView();
    }
  }, [hasCartItems, isPending]);

  useEffect(() => {
    if (sessionData?.user?.name) {
      const parts = sessionData.user.name.split(" ");
      setFormData((prev) => ({
        ...prev,
        firstName: prev.firstName || parts[0] || "",
        lastName: prev.lastName || parts.slice(1).join(" "),
      }));
    }
  }, [sessionData]);

  const saveSignInDraft = () => {
    try {
      sessionStorage.setItem(checkoutDraftKey, JSON.stringify(formData));
    } catch {
      // Sign-in can continue even when browser storage is unavailable.
    }
  };

  const signInToPlaceOrder = () => {
    saveSignInDraft();
    const { pathname, search } = window.location;
    window.location.assign(getLoginHref(`${pathname}${search}#place-order`));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setAddressFeedback(null);
    if (name === "zipCode") {
      const pin = value.replace(/\D/g, "").slice(0, 6);
      setFormData((prev) => ({ ...prev, zipCode: pin }));
      void lookupPinCode(pin, ({ city, state }) => {
        setFormData((prev) => prev.zipCode === pin ? {
          ...prev,
          city: prev.city === formData.city ? city : prev.city,
          state: prev.state === formData.state ? state : prev.state,
        } : prev);
      });
      return;
    }
    if (name === "phone") {
      const digitsOnly = value.replace(/\D/g, "").slice(0, 10);
      setFormData((prev) => ({ ...prev, phone: digitsOnly }));
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationMessage("Location is unavailable in this browser. Enter your delivery address manually.");
      return;
    }

    setLocating(true);
    setLocationMessage("");
    void lookupPinCode("");
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      try {
        const locality = await getDeliveryLocation(coords);
        setFormData((prev) => prev.zipCode === formData.zipCode ? {
          ...prev,
          address: prev.address === formData.address ? locality.address || prev.address : prev.address,
          city: prev.city === formData.city ? locality.city || prev.city : prev.city,
          state: prev.state === formData.state ? locality.state || prev.state : prev.state,
          zipCode: locality.zipCode || prev.zipCode,
        } : prev);
        setAddressFeedback(null);
        setLocationMessage(locality.address
          ? "Review the detected address and add your flat or house number if needed."
          : "Review the detected details and enter your street address.");
      } catch {
        setLocationMessage("We couldn't look up your address. Try again or enter it manually.");
      } finally {
        setLocating(false);
      }
    }, (locationError) => {
      setLocationMessage(locationError.code === 1
        ? "Location permission was denied. Allow access in your browser or enter your address manually."
        : "We couldn't detect your location. Try again or enter your address manually.");
      setLocating(false);
    }, { enableHighAccuracy: true, timeout: 10000 });
  };

  const handleSaveAddress = async () => {
    const address = new FormData();
    address.set("firstName", formData.firstName);
    address.set("lastName", formData.lastName);
    address.set("address1", formData.address);
    address.set("city", formData.city);
    address.set("state", formData.state);
    address.set("zip", formData.zipCode);
    setIsSavingAddress(true);
    setAddressFeedback(null);

    try {
      const result = await createAddress(address);
      setAddressFeedback(result.error
        ? { saved: false, text: result.error }
        : { saved: true, text: "Address saved." });
    } catch {
      setAddressFeedback({ saved: false, text: "Could not save your address. Check that you are signed in and try again." });
    } finally {
      setIsSavingAddress(false);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isPending) return;
    if (!sessionData?.user) {
      signInToPlaceOrder();
      return;
    }

    if (cart.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    if (!/^\d{10}$/.test(formData.phone)) {
      setError("Please enter a valid 10-digit phone number (numbers only).");
      return;
    }

    for (const item of cart) {
      if (typeof item.maxStock === "number") {
        if (item.maxStock <= 0) {
          setError(`"${item.name}" is currently out of stock. Please remove it from your bag.`);
          return;
        }
        if (item.quantity > item.maxStock) {
          setError(`Only ${item.maxStock} unit(s) of "${item.name}" available in stock.`);
          return;
        }
      }
    }

    setIsSubmitting(true);
    setError(null);

    const fullAddress = `${formData.address}, ${formData.city}, ${formData.state} ${formData.zipCode}`;

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart,
          total,
          shippingAddress: fullAddress,
          phone: formData.phone,
          appliedCoupon: appliedCoupon || undefined,
          discountAmount: discountAmount || 0,
          freeAccessory: Boolean(freeAccessory),
        }),
      });

      const data = await response.json();

      if (response.ok) {
        window.location.href = `/checkout/success?orderId=${data.order.id}`;
      } else {
        if (response.status === 401) {
          signInToPlaceOrder();
        } else {
          setError(data.error || "Failed to place order.");
        }
      }
    } catch (err) {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const shippingCost = subtotal >= freeShippingThreshold ? 0 : 500; // Flat 500 if under threshold
  const total = Math.max(0, subtotal - discountAmount) + shippingCost;

  const handleManualApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError(null);
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    if (code === "SAVE300" || code === "FREEBELT") {
      applyCoupon(code);
      setCouponInput("");
    } else {
      setCouponError("Invalid coupon code. Try SAVE300 or FREEBELT");
    }
  };

  if (cart.length === 0) {
    return (
      <div style={{ minHeight: "100vh", backgroundColor: "#fafafa", display: "flex", flexDirection: "column" }}>
        <Navbar loginHref={shippingLoginHref} />
        <main style={{ flex: 1, maxWidth: "896px", margin: isMobile ? "48px auto 0" : "64px auto 0", width: "100%", padding: isMobile ? "32px 16px" : "96px 24px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
          <h1 style={{ fontSize: "24px", fontWeight: "bold", textTransform: "uppercase", letterSpacing: "0.1em", color: "#18181b", marginBottom: "16px" }}>Checkout</h1>
          <p style={{ color: "#71717a", marginBottom: "32px" }}>Your shopping bag is empty.</p>
          <Link href="/all-products" style={{ backgroundColor: "#000", color: "#fff", padding: "16px 32px", fontSize: "12px", fontWeight: "bold", textTransform: "uppercase", letterSpacing: "0.1em", textDecoration: "none" }}>
            Return to Shop
          </Link>
        </main>
      </div>
    );
  }

  const inputStyle = {
    width: "100%",
    backgroundColor: "#fff",
    border: "1px solid #e4e4e7",
    padding: "12px 16px",
    fontSize: "14px",
    outline: "none",
    boxSizing: "border-box" as "border-box"
  };

  const labelStyle = {
    display: "block",
    fontSize: "11px",
    fontWeight: "bold",
    textTransform: "uppercase" as "uppercase",
    letterSpacing: "0.05em",
    color: "#71717a",
    marginBottom: "8px"
  };

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#fafafa", display: "flex", flexDirection: "column" }}>
      <Navbar loginHref={shippingLoginHref} onLoginClick={saveSignInDraft} />
      
      <main style={{ flex: 1, maxWidth: "1152px", margin: isMobile ? "48px auto 0" : "64px auto 0", width: "100%", padding: isMobile ? "8px 16px 24px" : "48px 24px" }}>
        <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", gap: "32px" }}>
          
          {/* Left Column - Form */}
          <div style={{ flex: "1 1 60%", width: "100%" }}>
            <div style={{ marginBottom: "32px" }}>
              <h1 style={{ fontSize: isMobile ? "24px" : "30px", fontWeight: "800", textTransform: "uppercase", letterSpacing: "-0.025em", color: "#18181b", marginBottom: "8px", marginTop: "0" }}>Secure Checkout</h1>
              <p style={{ fontSize: "14px", color: "#71717a", margin: 0 }}>Please fill out your shipping and payment details below.</p>
              {!isPending && !sessionData?.user && (
                <Link href={shippingLoginHref} onClick={saveSignInDraft} className="mt-3 inline-block text-sm font-medium underline">
                  Sign in to continue checkout
                </Link>
              )}
            </div>

            {error && (
              <div style={{ backgroundColor: "#fef2f2", border: "1px solid #fecaca", color: "#dc2626", padding: "12px 16px", borderRadius: "6px", marginBottom: "32px", fontSize: "14px", fontWeight: "500" }}>
                {error}
              </div>
            )}

            <form onSubmit={handlePlaceOrder} style={{ display: "flex", flexDirection: "column", gap: "40px" }}>
              {/* Shipping Section */}
              <section id="shipping-information" className="scroll-mt-24">
                <h2 style={{ fontSize: "12px", fontWeight: "bold", textTransform: "uppercase", letterSpacing: "0.1em", color: "#18181b", marginBottom: "24px", paddingBottom: "8px", borderBottom: "1px solid #e4e4e7" }}>1. Shipping Information</h2>
                <div className="mb-4">
                  <button
                    type="button"
                    onClick={handleUseCurrentLocation}
                    disabled={locating || isSubmitting || isSavingAddress}
                    aria-describedby="delivery-location-hint"
                    className="inline-flex items-center gap-2 border border-zinc-900 px-4 py-2.5 text-sm font-semibold disabled:opacity-60"
                  >
                    <LocateFixed size={16} aria-hidden="true" />
                    {locating ? "Detecting your location…" : "Use My Current Location"}
                  </button>
                  <p id="delivery-location-hint" className="mt-2 text-xs text-zinc-600">
                    Uses your device location to look up your delivery address. Address data © <a href="https://www.openstreetmap.org/copyright" className="underline">OpenStreetMap contributors</a>.
                  </p>
                  <p role="status" className="mt-1 text-sm text-zinc-700">{locationMessage}</p>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: "16px" }}>
                  <div>
                    <label style={labelStyle}>First Name</label>
                    <input required type="text" name="firstName" value={formData.firstName} onChange={handleChange} style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>Last Name</label>
                    <input required type="text" name="lastName" value={formData.lastName} onChange={handleChange} style={inputStyle} />
                  </div>
                  <div style={{ gridColumn: "1 / -1" }}>
                    <label style={labelStyle}>Address</label>
                    <input required type="text" name="address" value={formData.address} onChange={handleChange} style={inputStyle} placeholder="Street address, apartment, suite, etc." />
                  </div>
                  <div>
                    <label htmlFor="checkout-pin-code" style={labelStyle}>PIN Code</label>
                    <input id="checkout-pin-code" required type="text" inputMode="numeric" autoComplete="postal-code" pattern={indianPinCodePattern} title="Enter a 6-digit Indian PIN Code" name="zipCode" value={formData.zipCode} onChange={handleChange} aria-describedby="checkout-pin-status" style={inputStyle} />
                    <p id="checkout-pin-status" role="status" className="mt-1 text-xs text-zinc-600">{pinCodeMessage}</p>
                  </div>
                  <div>
                    <label style={labelStyle}>City</label>
                    <input required type="text" name="city" value={formData.city} onChange={handleChange} style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>State</label>
                    <input required type="text" name="state" value={formData.state} onChange={handleChange} style={inputStyle} />
                  </div>
                  <div style={{ gridColumn: "1 / -1", marginTop: isMobile ? "0" : "8px" }}>
                    <label style={labelStyle}>Phone Number</label>
                    <input
                      required
                      type="tel"
                      inputMode="numeric"
                      pattern="[0-9]{10}"
                      maxLength={10}
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="10-digit mobile number"
                      title="Please enter a valid 10-digit phone number (numbers only)"
                      style={inputStyle}
                    />
                  </div>
                </div>
                {sessionData?.user && (
                  <div style={{ marginTop: "16px" }}>
                    <button
                      type="button"
                      onClick={handleSaveAddress}
                      disabled={isSavingAddress || isSubmitting}
                      style={{ border: "1px solid #18181b", padding: "10px 16px", fontSize: "13px", fontWeight: 600 }}
                    >
                      {isSavingAddress ? "Saving address..." : "Save address"}
                    </button>
                    {addressFeedback && (
                      <p role={addressFeedback.saved ? "status" : "alert"} style={{ marginTop: "8px", fontSize: "13px" }}>
                        {addressFeedback.text}{" "}
                        {addressFeedback.saved && <Link href="/profile/addresses" style={{ textDecoration: "underline" }}>View saved addresses</Link>}
                      </p>
                    )}
                  </div>
                )}
              </section>

              {/* Payment Section */}
              <section>
                <h2 style={{ fontSize: "12px", fontWeight: "bold", textTransform: "uppercase", letterSpacing: "0.1em", color: "#18181b", marginBottom: "24px", paddingBottom: "8px", borderBottom: "1px solid #e4e4e7" }}>2. Payment Method</h2>
                <div style={{ backgroundColor: "#fff", border: "1px solid #000", padding: "16px", borderRadius: "4px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <input type="radio" id="cod" name="payment" checked readOnly style={{ width: "16px", height: "16px", accentColor: "#000" }} />
                    <label htmlFor="cod" style={{ fontSize: "14px", fontWeight: "bold", color: "#18181b", textTransform: "uppercase", letterSpacing: "0.025em", margin: 0 }}>Cash on Delivery (COD)</label>
                  </div>
                  <p style={{ fontSize: "12px", color: "#71717a", marginTop: "8px", marginLeft: "28px", marginBottom: 0 }}>Pay with cash upon delivery.</p>
                </div>
                <div style={{ backgroundColor: "#fafafa", border: "1px solid #e4e4e7", padding: "16px", borderRadius: "4px", marginTop: "12px", opacity: 0.6 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <input type="radio" id="card" name="payment" disabled style={{ width: "16px", height: "16px" }} />
                    <label htmlFor="card" style={{ fontSize: "14px", fontWeight: "bold", color: "#18181b", textTransform: "uppercase", letterSpacing: "0.025em", margin: 0 }}>Credit / Debit Card</label>
                  </div>
                  <p style={{ fontSize: "12px", color: "#71717a", marginTop: "8px", marginLeft: "28px", marginBottom: 0 }}>Online payments are coming soon.</p>
                </div>
              </section>

              {/* Submit Button */}
              <div id="place-order" className="scroll-mt-24">
                <button
                  type="submit"
                  disabled={isSubmitting || isPending}
                  style={{
                    width: "100%",
                    backgroundColor: "#000",
                    color: "#fff",
                    padding: "20px 32px",
                    fontSize: "14px",
                    fontWeight: "bold",
                    textTransform: "uppercase",
                    letterSpacing: "0.1em",
                    border: "none",
                    cursor: isSubmitting ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "12px",
                    opacity: isSubmitting ? 0.7 : 1
                  }}
                >
                  {isSubmitting ? (
                    "Processing..."
                  ) : (
                    <>
                      Place Order <ArrowRight size={18} />
                    </>
                  )}
                </button>
                

              </div>
            </form>
          </div>

          {/* Right Column - Order Summary */}
          <div style={{ flex: "1 1 35%", width: "100%" }}>
            <div style={{ backgroundColor: "#fff", border: "1px solid #e4e4e7", padding: isMobile ? "16px" : "24px", position: isMobile ? "static" : "sticky", top: "112px", marginTop: isMobile ? "32px" : "0" }}>
              <h2 style={{ fontSize: "12px", fontWeight: "bold", textTransform: "uppercase", letterSpacing: "0.1em", color: "#18181b", marginBottom: "24px", marginTop: "0" }}>Order Summary</h2>
              
              <div style={{ display: "flex", flexDirection: "column", gap: "24px", marginBottom: "24px", paddingBottom: "24px", borderBottom: "1px solid #e4e4e7" }}>
                {cart.map((item) => (
                  <div key={item.id} style={{ display: "flex", gap: "16px" }}>
                    <div style={{ position: "relative", width: "64px", height: "64px", backgroundColor: "#fafafa", border: "1px solid #f4f4f5", flexShrink: 0 }}>
                      <Image src={item.image} alt={item.name} fill sizes="64px" style={{ objectFit: "contain", padding: "8px" }} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "center" }}>
                      <p style={{ fontSize: "12px", fontWeight: "bold", color: "#18181b", textTransform: "uppercase", letterSpacing: "0.025em", margin: "0 0 4px 0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{item.name}</p>
                      {item.color && <p style={{ fontSize: "10px", color: "#71717a", textTransform: "uppercase", margin: "0 0 8px 0" }}>{item.color}</p>}
                      
                      {/* Quantity Controls */}
                      <div style={{ display: "flex", alignItems: "center", border: "1px solid #e4e4e7", borderRadius: "2px", width: "fit-content" }}>
                         <button type="button" onClick={() => updateQuantity(item.id, -1)} style={{ background: "none", border: "none", padding: "4px 8px", cursor: "pointer", color: "#71717a", display: "flex", alignItems: "center" }}><Minus size={12} /></button>
                         <span style={{ fontSize: "12px", fontWeight: "bold", padding: "0 4px", minWidth: "20px", textAlign: "center" }}>{item.quantity}</span>
                         <button
                           type="button"
                           onClick={() => updateQuantity(item.id, 1)}
                           disabled={typeof item.maxStock === "number" && item.quantity >= item.maxStock}
                           style={{
                             background: "none",
                             border: "none",
                             padding: "4px 8px",
                             cursor: typeof item.maxStock === "number" && item.quantity >= item.maxStock ? "not-allowed" : "pointer",
                             color: typeof item.maxStock === "number" && item.quantity >= item.maxStock ? "#d4d4d8" : "#71717a",
                             display: "flex",
                             alignItems: "center",
                           }}
                         >
                           <Plus size={12} />
                         </button>
                      </div>
                      {typeof item.maxStock === "number" && item.maxStock <= 0 && (
                        <p style={{ fontSize: "10px", color: "#dc2626", fontWeight: 600, margin: "4px 0 0 0" }}>
                          Out of stock
                        </p>
                      )}
                      {typeof item.maxStock === "number" && item.maxStock > 0 && item.quantity >= item.maxStock && (
                        <p style={{ fontSize: "10px", color: "#b45309", fontWeight: 500, margin: "4px 0 0 0" }}>
                          Max stock: {item.maxStock}
                        </p>
                      )}

                    </div>
                    <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "flex-end", textAlign: "right" }}>
                      <p style={{ fontSize: "12px", fontWeight: "bold", color: "#18181b", margin: 0 }}>{formatPrice(item.numericPrice * item.quantity, currencySymbol)}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Promo Code / Coupon Section */}
              <div style={{ marginBottom: "20px", paddingBottom: "20px", borderBottom: "1px solid #e4e4e7" }}>
                {appliedCoupon ? (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      backgroundColor: "#f4f4f5",
                      border: "1px dashed #18181b",
                      padding: "10px 14px",
                      borderRadius: "4px",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <Tag size={14} style={{ color: "#18181b" }} />
                      <div>
                        <span style={{ fontSize: "12px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.05em", color: "#18181b" }}>
                          {appliedCoupon}
                        </span>
                        <p style={{ fontSize: "11px", color: "#16a34a", margin: "2px 0 0 0", fontWeight: "600" }}>
                          {appliedCoupon === "SAVE300" ? "Flat ₹300 Discount Applied" : "Free Accessory (Weightlifting Belt) Included"}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeCoupon()}
                      style={{
                        background: "none",
                        border: "none",
                        color: "#71717a",
                        cursor: "pointer",
                        padding: "4px",
                        display: "flex",
                        alignItems: "center",
                      }}
                      title="Remove coupon"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleManualApplyCoupon} style={{ display: "flex", gap: "8px" }}>
                    <input
                      type="text"
                      placeholder="Coupon Code (e.g. SAVE300)"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      style={{
                        flex: 1,
                        padding: "8px 12px",
                        fontSize: "12px",
                        textTransform: "uppercase",
                        letterSpacing: "0.05em",
                        border: "1px solid #e4e4e7",
                        borderRadius: "2px",
                        outline: "none",
                      }}
                    />
                    <button
                      type="submit"
                      style={{
                        backgroundColor: "#18181b",
                        color: "#fff",
                        padding: "8px 14px",
                        fontSize: "11px",
                        fontWeight: "700",
                        textTransform: "uppercase",
                        letterSpacing: "0.05em",
                        border: "none",
                        cursor: "pointer",
                        borderRadius: "2px",
                      }}
                    >
                      Apply
                    </button>
                  </form>
                )}
                {couponError && (
                  <p style={{ fontSize: "11px", color: "#dc2626", marginTop: "6px", marginBottom: 0 }}>
                    {couponError}
                  </p>
                )}
              </div>

              {/* Free Accessory Highlight */}
              {freeAccessory && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    backgroundColor: "#ecfdf5",
                    border: "1px solid #a7f3d0",
                    padding: "10px 12px",
                    borderRadius: "4px",
                    marginBottom: "20px",
                  }}
                >
                  <Gift size={16} style={{ color: "#059669", flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: "12px", fontWeight: "700", color: "#065f46", margin: 0 }}>
                      Free Accessory Unlocked!
                    </p>
                    <p style={{ fontSize: "11px", color: "#047857", margin: "2px 0 0 0" }}>
                      Premium Favior Weightlifting Gym Belt added to your order for ₹0.
                    </p>
                  </div>
                </div>
              )}

              <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "14px", color: "#52525b", marginBottom: "24px", paddingBottom: "24px", borderBottom: "1px solid #e4e4e7" }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>Subtotal</span>
                  <span style={{ fontWeight: "500", color: "#18181b" }}>{formatPrice(subtotal, currencySymbol)}</span>
                </div>
                {discountAmount > 0 && (
                  <div style={{ display: "flex", justifyContent: "space-between", color: "#16a34a" }}>
                    <span>Coupon Discount ({appliedCoupon})</span>
                    <span style={{ fontWeight: "600" }}>-{formatPrice(discountAmount, currencySymbol)}</span>
                  </div>
                )}
                {freeAccessory && (
                  <div style={{ display: "flex", justifyContent: "space-between", color: "#059669" }}>
                    <span>Free Accessory (Belt)</span>
                    <span style={{ fontWeight: "600" }}>FREE</span>
                  </div>
                )}
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>Shipping</span>
                  <span style={{ fontWeight: "500", color: "#18181b" }}>{shippingCost === 0 ? "Free" : formatPrice(shippingCost, currencySymbol)}</span>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", color: "#18181b" }}>
                <span style={{ fontSize: "16px", fontWeight: "bold", textTransform: "uppercase", letterSpacing: "0.05em" }}>Total</span>
                <span style={{ fontSize: "20px", fontWeight: "800" }}>{formatPrice(total, currencySymbol)}</span>
              </div>
            </div>
          </div>
          
        </div>
      </main>
    </div>
  );
}
