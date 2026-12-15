import { SHIPPING_LABEL } from "@/lib/storefront-labels";
import React from "react";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";

export default function ShippingPage() {
  return (
    <div style={{ backgroundColor: "#ffffff", color: "#18181b", fontFamily: "var(--font-sans), sans-serif", minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Navbar />

      <main className="text-center md:text-left" style={{ flexGrow: 1, paddingTop: "4rem", paddingBottom: "6rem", paddingLeft: "1.5rem", paddingRight: "1.5rem" }}>
        <div style={{ maxWidth: "48rem", margin: "0 auto" }}>
          
          <div className="text-center md:text-left" style={{ marginBottom: "3rem" }}>
            <h1 style={{ fontSize: "clamp(2.5rem, 5vw, 3.5rem)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "-0.02em", marginBottom: "1rem" }}>
              {SHIPPING_LABEL}
            </h1>
            <p style={{ color: "#52525b", fontSize: "1.125rem", margin: 0 }}>
              At FAVIOR, we aim to deliver your fitness essentials safely and efficiently to your doorstep.
            </p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "3rem" }}>
            
            <section>
              <h2 style={{ fontSize: "1.25rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.025em", marginBottom: "1rem", borderBottom: "1px solid #e4e4e7", paddingBottom: "0.5rem", margin: "0 0 1rem 0" }}>Order Processing</h2>
              <ul className="list-disc space-y-2 pl-5 text-left leading-relaxed text-zinc-600">
                <li>Orders are processed within 1–2 business days after successful payment confirmation. For Cash on Delivery, processing starts after your order is confirmed.</li>
                <li>Orders placed on Sundays or public holidays may be processed on the next working day.</li>
                <li>You will receive an order confirmation once your purchase is successful.</li>
              </ul>
            </section>

            <section>
              <h2 style={{ fontSize: "1.25rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.025em", marginBottom: "1rem", borderBottom: "1px solid #e4e4e7", paddingBottom: "0.5rem", margin: "0 0 1rem 0" }}>Delivery Timelines</h2>
              <ul className="list-disc space-y-2 pl-5 text-left leading-relaxed text-zinc-600">
                <li>Metro cities: 2–5 business days</li>
                <li>Other cities: 4–7 business days</li>
                <li>Remote locations: 5–10 business days</li>
              </ul>
              <p className="mt-4 leading-relaxed text-zinc-600">
                Delivery timelines are estimates and may vary depending on the delivery location and courier partner.
              </p>
            </section>

            <section>
              <h2 style={{ fontSize: "1.25rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.025em", marginBottom: "1rem", borderBottom: "1px solid #e4e4e7", paddingBottom: "0.5rem", margin: "0 0 1rem 0" }}>Shipping Charges</h2>
              <ul className="list-disc space-y-2 pl-5 text-left leading-relaxed text-zinc-600">
                <li>Free domestic shipping on orders with a subtotal of ₹1,999 or more.</li>
                <li>Orders below ₹1,999 have a ₹500 shipping fee.</li>
                <li>Any applicable shipping charges will be displayed during checkout.</li>
              </ul>
            </section>

            <section>
              <h2 style={{ fontSize: "1.25rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.025em", marginBottom: "1rem", borderBottom: "1px solid #e4e4e7", paddingBottom: "0.5rem", margin: "0 0 1rem 0" }}>Order Tracking</h2>
              <p className="leading-relaxed text-zinc-600">
                Once your order is dispatched, you will receive a tracking link through your registered email or mobile number.
              </p>
            </section>

            <section>
              <h2 style={{ fontSize: "1.25rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.025em", marginBottom: "1rem", borderBottom: "1px solid #e4e4e7", paddingBottom: "0.5rem", margin: "0 0 1rem 0" }}>
                International Shipping
              </h2>
              <div style={{ color: "#52525b", lineHeight: 1.6, display: "flex", flexDirection: "column", gap: "1rem" }}>
                <p style={{ margin: 0 }}>
                  We currently offer international shipping to select countries worldwide. Shipping charges for your order will be calculated and displayed at checkout.
                </p>
                <p style={{ margin: 0 }}>
                  Your order may be subject to import duties and taxes (including VAT), which are incurred once a shipment reaches your destination country. Favior is not responsible for these charges if they are applied and are your responsibility as the customer.
                </p>
              </div>
            </section>

            <section>
              <h2 style={{ fontSize: "1.25rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.025em", marginBottom: "1rem", borderBottom: "1px solid #e4e4e7", paddingBottom: "0.5rem", margin: "0 0 1rem 0" }}>Delivery Issues</h2>
              <p className="leading-relaxed text-zinc-600">
                If your order is delayed, damaged or marked as delivered but not received, contact our customer support team at{" "}
                <a className="underline" href="mailto:support@favior.com">support@favior.com</a>.
              </p>
            </section>

          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
