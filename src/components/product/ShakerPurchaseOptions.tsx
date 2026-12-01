"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import type { ThreeDShakerData } from "@/lib/server/controllers/three-d-shaker.controller";
import { getShakerCartItem } from "@/lib/shaker-product";
import styles from "./ShakerPurchaseOptions.module.css";

export function ShakerPurchaseOptions({
  shaker,
  initialSize,
}: {
  shaker: ThreeDShakerData;
  initialSize: string;
}) {
  const router = useRouter();
  const { addToCart, closeCart } = useCart();
  const [size, setSize] = useState(initialSize);
  const [variantStock, setVariantStock] = useState<Record<string, number>>({});
  const variant = shaker.variants.find((option) => option.name === size) ?? shaker.variants[0];
  const item = getShakerCartItem(shaker, variant);

  useEffect(() => {
    fetch("/api/products", { cache: "no-store" })
      .then((res) => res.json())
      .then((json) => {
        if (json?.success && Array.isArray(json.data)) {
          const map: Record<string, number> = {};
          for (const p of json.data) {
            if (p.slug && typeof p.quantity === "number") {
              map[String(p.slug).toLowerCase()] = p.quantity;
            }
          }
          setVariantStock(map);
        }
      })
      .catch(() => {});
  }, []);

  const currentStock = variantStock[item.slug.toLowerCase()];
  const isOutOfStock = typeof currentStock === "number" && currentStock <= 0;

  function buyNow() {
    if (isOutOfStock) return;
    addToCart({
      ...item,
      maxStock: typeof currentStock === "number" ? currentStock : undefined,
    });
    closeCart();
    router.push("/checkout");
  }

  function handleAddToCart() {
    if (isOutOfStock) return;
    addToCart({
      ...item,
      maxStock: typeof currentStock === "number" ? currentStock : undefined,
    });
  }

  return (
    <div className={styles.purchaseOptions}>
      <p aria-live="polite" className="text-2xl font-semibold tabular-nums">
        {item.price}
      </p>
      <fieldset className={styles.capacity}>
        <legend className={styles.label}>Capacity</legend>
        <div className={styles.sizes}>
          {shaker.variants.map((option) => (
            <button
              key={option.name}
              type="button"
              aria-pressed={option.name === variant.name}
              onClick={() => setSize(option.name)}
              className={styles.sizeButton}
            >
              {option.name}
            </button>
          ))}
        </div>
      </fieldset>
      <div className={`hero-action-row ${styles.actions}`}>
        <button
          type="button"
          onClick={buyNow}
          disabled={isOutOfStock}
          className={`hero-btn-buy ${isOutOfStock ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          {isOutOfStock ? "Out of Stock" : "Buy Now"}
        </button>
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className={`hero-btn-cart ${isOutOfStock ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          {isOutOfStock ? "Out of Stock" : "Add to Cart"}
        </button>
      </div>
    </div>
  );
}
