"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { getFitnessProductDetails, getStorefrontProductName } from "@/lib/fitness-product-details";
import { formatCompareAtPrice } from "@/lib/format-price";

export interface WishlistItem {
  id: string; // Unique item ID
  productId: string;
  name: string;
  price: string;
  originalPrice?: string;
  numericPrice: number;
  image: string;
  color?: string;
  size?: string;
  slug?: string;
}

export interface AddToWishlistPayload {
  id?: string;
  productId?: string;
  slug?: string;
  name?: string;
  title?: string;
  price?: string | number;
  originalPrice?: string;
  image?: string;
  img?: string;
  color?: string;
  colorName?: string;
  size?: string;
}

interface WishlistContextType {
  wishlist: WishlistItem[];
  isOpen: boolean;
  openWishlist: () => void;
  closeWishlist: () => void;
  toggleWishlist: () => void;
  addToWishlist: (payload: AddToWishlistPayload) => void;
  removeFromWishlist: (id: string) => void;
  clearWishlist: () => void;
  isInWishlist: (productId: string) => boolean;
  totalItems: number;
}

const STORAGE_KEY = "favior_wishlist";

export function parseNumericPrice(price?: string | number): number {
  if (typeof price === "number") return isNaN(price) ? 0 : price;
  if (!price) return 0;
  const str = price.toString().replace(/,/g, "");
  const match = str.match(/\d+(?:\.\d+)?/);
  if (!match) return 0;
  const val = parseFloat(match[0]);
  return isNaN(val) ? 0 : val;
}

export function formatPrice(amount: number, symbol = "₹"): string {
  const rounded = Math.round(amount);
  return `${symbol}${rounded.toLocaleString("en-IN")}`;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setWishlist(
            parsed.map((item: WishlistItem) => {
              const details = getFitnessProductDetails(item.slug) ?? getFitnessProductDetails(item.productId);
              if (details) {
                const { name, price } = details.card;
                const originalPrice = formatCompareAtPrice(price, item.originalPrice) || undefined;
                return { ...item, name, price, originalPrice, numericPrice: details.numericPrice };
              }
              const repairedPrice = parseNumericPrice(item.price);
              return {
                ...item,
                name: getStorefrontProductName(item.name, item.slug ?? item.productId),
                numericPrice:
                  repairedPrice > 0 ? repairedPrice : item.numericPrice || 0,
              };
            })
          );
        }
      }
    } catch (e) {
      console.error("Failed to load wishlist from localStorage", e);
    } finally {
      setIsLoaded(true);
    }

    // Sync with database wishlist when user is logged in
    fetch("/api/wishlist", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data?.authenticated && Array.isArray(data.items)) {
          setWishlist((prev) => {
            const merged = [...prev];
            for (const dbItem of data.items) {
              const exists = merged.some(
                (m) =>
                  m.productId === dbItem.productId ||
                  m.id === dbItem.id ||
                  (m.slug && m.slug === dbItem.slug)
              );
              if (!exists) {
                merged.push({
                  ...dbItem,
                  numericPrice: parseNumericPrice(dbItem.price),
                });
              }
            }
            return merged;
          });
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(wishlist));
    } catch (e) {
      console.error("Failed to save wishlist to localStorage", e);
    }
  }, [wishlist, isLoaded]);

  const openWishlist = useCallback(() => setIsOpen(true), []);
  const closeWishlist = useCallback(() => setIsOpen(false), []);
  const toggleWishlist = useCallback(() => setIsOpen((prev) => !prev), []);

  const addToWishlist = useCallback((payload: AddToWishlistPayload) => {
    const rawId = payload.id || payload.productId || payload.slug || "item-" + Date.now();
    const color = payload.color || payload.colorName || "";
    const size = payload.size || "";
    const uniqueId = `${rawId}${color ? `-${color}` : ""}${size ? `-${size}` : ""}`;
    const name = getStorefrontProductName(payload.name || payload.title || "Favior Product", payload.slug || rawId);
    const image = payload.image || payload.img || "";
    const numericPrice = parseNumericPrice(payload.price);
    const rawPriceStr = typeof payload.price === "string" ? payload.price : formatPrice(numericPrice);

    setWishlist((prev) => {
      const existingIndex = prev.findIndex((item) => item.id === uniqueId);
      if (existingIndex > -1) {
        return prev; // Already in wishlist
      }
      return [
        ...prev,
        {
          id: uniqueId,
          productId: rawId,
          name,
          price: rawPriceStr,
          originalPrice: payload.originalPrice,
          numericPrice,
          image,
          color,
          size,
          slug: payload.slug || rawId,
        },
      ];
    });

    setIsOpen(true); // Optionally slide open when added, similar to cart

    // Sync addition to database if logged in
    fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: rawId,
        productId: rawId,
        slug: payload.slug || rawId,
      }),
    }).catch(() => {});
  }, []);

  const removeFromWishlist = useCallback((id: string) => {
    setWishlist((prev) => {
      const target = prev.find((item) => item.id === id || item.productId === id);
      const syncId = target?.productId || target?.slug || id;
      fetch(`/api/wishlist?productId=${encodeURIComponent(syncId)}`, {
        method: "DELETE",
      }).catch(() => {});
      return prev.filter((item) => item.id !== id && item.productId !== id);
    });
  }, []);

  const clearWishlist = useCallback(() => {
    setWishlist([]);
  }, []);

  const isInWishlist = useCallback(
    (productId: string) => {
      return wishlist.some((item) => item.productId === productId || item.id === productId);
    },
    [wishlist]
  );

  const totalItems = wishlist.length;

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        isOpen,
        openWishlist,
        closeWishlist,
        toggleWishlist,
        addToWishlist,
        removeFromWishlist,
        clearWishlist,
        isInWishlist,
        totalItems,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
}
