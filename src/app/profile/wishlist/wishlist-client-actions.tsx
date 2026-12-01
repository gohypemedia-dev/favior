"use client";

import { useState } from "react";
import { Trash2, Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCart, parseNumericPrice } from "@/context/CartContext";

interface WishlistClientActionsProps {
  userId: string;
  productId: string;
  name?: string;
  price?: string | number;
  originalPrice?: string;
  image?: string;
  slug?: string;
}

export default function WishlistClientActions({
  userId,
  productId,
  name,
  price,
  originalPrice,
  image,
  slug,
}: WishlistClientActionsProps) {
  const [isRemoving, setIsRemoving] = useState(false);
  const [added, setAdded] = useState(false);
  const router = useRouter();
  const { addToCart } = useCart();

  const handleAddToCart = () => {
    addToCart({
      id: productId,
      name: name || "Favior Product",
      price: parseNumericPrice(price),
      originalPrice,
      image: image || "",
      slug: slug || productId,
      quantity: 1,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const handleRemove = async () => {
    setIsRemoving(true);
    try {
      const { toggleWishlistAction } = await import("./actions");
      await toggleWishlistAction(userId, productId);
      router.refresh();
    } catch (e) {
      console.error(e);
    } finally {
      setIsRemoving(false);
    }
  };

  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <button
        type="button"
        onClick={handleAddToCart}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "6px",
          fontSize: "11px",
          fontWeight: "bold",
          textTransform: "uppercase",
          letterSpacing: "0.05em",
          padding: "8px 16px",
          backgroundColor: added ? "#16a34a" : "#000",
          color: "#fff",
          border: "none",
          cursor: "pointer",
          transition: "background-color 0.2s ease",
        }}
      >
        {added ? (
          <>
            <Check size={14} /> Added
          </>
        ) : (
          "Add to Cart"
        )}
      </button>
      <button
        type="button"
        onClick={handleRemove}
        disabled={isRemoving}
        style={{ background: "none", border: "none", cursor: isRemoving ? "not-allowed" : "pointer", color: "#a1a1aa", padding: "8px" }}
        aria-label="Remove from Wishlist"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}
