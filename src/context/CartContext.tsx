"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { formatShakerPrice, isShakerCatalogSlug, SHAKER_PRICE } from "@/lib/shaker-product";
import { getFitnessProductDetails, getStorefrontProductName } from "@/lib/fitness-product-details";
import { formatCompareAtPrice } from "@/lib/format-price";

export interface CartItem {
  id: string; // Unique cart item ID (productId + variant)
  productId: string;
  name: string;
  price: string;
  originalPrice?: string;
  numericPrice: number;
  image: string;
  color?: string;
  size?: string;
  quantity: number;
  maxStock?: number;
  slug?: string;
}

export interface AddToCartPayload {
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
  quantity?: number;
  maxStock?: number;
}

interface CartContextType {
  cart: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addToCart: (payload: AddToCartPayload) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, deltaOrQuantity: number, isDirectSet?: boolean) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
  freeShippingThreshold: number;
  shippingRemaining: number;
  freeShippingProgress: number;
  currencySymbol: string;
  appliedCoupon: string | null;
  discountAmount: number;
  freeAccessory: boolean;
  applyCoupon: (code: string) => void;
  removeCoupon: () => void;
  stockWarning: string | null;
  clearStockWarning: () => void;
  refreshStock: () => Promise<void>;
}

const STORAGE_KEY = "favior_shopping_cart";
const COUPON_STORAGE_KEY = "favior_applied_coupon";
const FREE_SHIPPING_THRESHOLD = 1999; // ₹1,999 threshold for free shipping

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

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [stockMap, setStockMap] = useState<Record<string, number>>({});
  const [stockWarning, setStockWarning] = useState<string | null>(null);

  const clearStockWarning = useCallback(() => setStockWarning(null), []);

  const resolveItemStock = useCallback(
    (
      item: { productId?: string; slug?: string; name?: string },
      map: Record<string, number>
    ): number | undefined => {
      const candidates = [item.productId, item.slug, item.name]
        .filter(Boolean)
        .map((s) => String(s).toLowerCase());
      for (const key of candidates) {
        if (typeof map[key] === "number") return map[key];
      }
      // Fallback alias match for legacy slugs (keep 300ml, 750ml, and 700ml strictly separate)
      const joined = candidates.join(" ");
      if (joined.includes("300ml")) {
        if (typeof map["favior-pro-shaker-300ml"] === "number") {
          return map["favior-pro-shaker-300ml"];
        }
      } else if (joined.includes("750ml")) {
        if (typeof map["favior-pro-shaker-750ml"] === "number") {
          return map["favior-pro-shaker-750ml"];
        }
      } else if (joined.includes("700ml") || joined.includes("phantom") || joined.includes("dune")) {
        if (typeof map["favior-pro-series-shaker-stealth-black"] === "number") {
          return map["favior-pro-series-shaker-stealth-black"];
        }
      }
      if (joined.includes("duffle") || joined.includes("heritage")) {
        if (typeof map["favior-heritage-gym-duffle-bag-35l"] === "number") {
          return map["favior-heritage-gym-duffle-bag-35l"];
        }
        if (typeof map["favior-heritage-gym-duffle-bag"] === "number") {
          return map["favior-heritage-gym-duffle-bag"];
        }
      }
      if (joined.includes("complete") || joined.includes("kit")) {
        if (typeof map["favior-complete-gym-kit"] === "number") {
          return map["favior-complete-gym-kit"];
        }
      }
      if (joined.includes("towel")) {
        if (typeof map["favior-luxury-gym-towel"] === "number") {
          return map["favior-luxury-gym-towel"];
        }
      }
      return undefined;
    },
    []
  );

  const refreshStock = useCallback(async () => {
    try {
      const res = await fetch("/api/products", { cache: "no-store" });
      if (!res.ok) return;
      const json = await res.json();
      const list = Array.isArray(json?.data) ? json.data : [];
      const nextMap: Record<string, number> = {};
      for (const p of list) {
        if (typeof p.quantity === "number") {
          if (p.id) nextMap[String(p.id).toLowerCase()] = p.quantity;
          if (p.slug) nextMap[String(p.slug).toLowerCase()] = p.quantity;
          if (p.name) nextMap[String(p.name).toLowerCase()] = p.quantity;
        }
      }
      setStockMap(nextMap);
      setCart((prevCart) =>
        prevCart.map((item) => {
          const liveStock = resolveItemStock(item, nextMap);
          if (typeof liveStock === "number") {
            return {
              ...item,
              maxStock: liveStock,
              quantity: liveStock > 0 && item.quantity > liveStock ? liveStock : item.quantity,
            };
          }
          return item;
        })
      );
    } catch (e) {
      console.error("Failed to sync product stock:", e);
    }
  }, [resolveItemStock]);

  useEffect(() => {
    if (isLoaded) {
      refreshStock();
    }
  }, [isLoaded, isOpen, refreshStock]);

  // Load initial cart and coupon from localStorage safely on client
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setCart(
            parsed.map((item: CartItem) => {
              const details = getFitnessProductDetails(item.slug) ?? getFitnessProductDetails(item.productId);
              if (details) {
                const { name, price } = details.card;
                const originalPrice = formatCompareAtPrice(price, item.originalPrice) || undefined;
                return { ...item, name, price, originalPrice, numericPrice: details.numericPrice };
              }
              if (isShakerCatalogSlug(item.slug) || isShakerCatalogSlug(item.productId)) {
                return {
                  ...item,
                  name: getStorefrontProductName(item.name, isShakerCatalogSlug(item.slug) ? item.slug : item.productId),
                  price: formatShakerPrice(SHAKER_PRICE),
                  originalPrice: undefined,
                  numericPrice: Number(SHAKER_PRICE),
                };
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
      const storedCoupon = localStorage.getItem(COUPON_STORAGE_KEY);
      if (storedCoupon) {
        setAppliedCoupon(storedCoupon);
      }
    } catch (e) {
      console.error("Failed to load cart from localStorage", e);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Sync to localStorage on cart change
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch (e) {
      console.error("Failed to save cart to localStorage", e);
    }
  }, [cart, isLoaded]);

  // Sync coupon to localStorage
  useEffect(() => {
    if (!isLoaded) return;
    try {
      if (appliedCoupon) {
        localStorage.setItem(COUPON_STORAGE_KEY, appliedCoupon);
      } else {
        localStorage.removeItem(COUPON_STORAGE_KEY);
      }
    } catch (e) {
      console.error("Failed to sync coupon to localStorage", e);
    }
  }, [appliedCoupon, isLoaded]);

  const applyCoupon = useCallback((code: string) => {
    const formatted = code.trim().toUpperCase();
    setAppliedCoupon(formatted);
  }, []);

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
  }, []);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);
  const toggleCart = useCallback(() => setIsOpen((prev) => !prev), []);

  const addToCart = useCallback(
    (payload: AddToCartPayload) => {
      const rawId = payload.id || payload.productId || payload.slug || "item-" + Date.now();
      const color = payload.color || payload.colorName || "";
      const size = payload.size || "";
      const uniqueId = `${rawId}${color ? `-${color}` : ""}${size ? `-${size}` : ""}`;
      const name = getStorefrontProductName(payload.name || payload.title || "Favior Product", payload.slug || rawId);
      const image = payload.image || payload.img || "";
      const numericPrice = parseNumericPrice(payload.price);
      const rawPriceStr = typeof payload.price === "string" ? payload.price : formatPrice(numericPrice);
      const addQty = payload.quantity && payload.quantity > 0 ? payload.quantity : 1;

      const knownStock =
        typeof payload.maxStock === "number"
          ? payload.maxStock
          : resolveItemStock({ productId: rawId, slug: payload.slug, name }, stockMap);

      if (typeof knownStock === "number" && knownStock <= 0) {
        setStockWarning(`"${name}" is currently out of stock.`);
        return;
      }

      setStockWarning(null);

      setCart((prevCart) => {
        const existingIndex = prevCart.findIndex((item) => item.id === uniqueId);
        let nextCart: CartItem[];
        if (existingIndex > -1) {
          const existingItem = prevCart[existingIndex];
          const maxAllowed =
            typeof knownStock === "number" ? knownStock : existingItem.maxStock;
          let nextQty = existingItem.quantity + addQty;
          if (typeof maxAllowed === "number" && nextQty > maxAllowed) {
            nextQty = Math.max(0, maxAllowed);
            setStockWarning(`Only ${maxAllowed} unit(s) of "${name}" available in stock.`);
          }
          nextCart = [...prevCart];
          nextCart[existingIndex] = {
            ...existingItem,
            maxStock: maxAllowed,
            quantity: nextQty,
          };
        } else {
          let initialQty = addQty;
          if (typeof knownStock === "number" && initialQty > knownStock) {
            initialQty = knownStock;
            setStockWarning(`Only ${knownStock} unit(s) of "${name}" available in stock.`);
          }

          nextCart = [
            ...prevCart,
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
              quantity: initialQty,
              maxStock: knownStock,
              slug: payload.slug || rawId,
            },
          ];
        }
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(nextCart));
        } catch {}
        return nextCart;
      });

      // Automatically slide open the side cart drawer on item add
      setIsOpen(true);
    },
    [resolveItemStock, stockMap]
  );

  const removeFromCart = useCallback((id: string) => {
    setStockWarning(null);
    setCart((prevCart) => prevCart.filter((item) => item.id !== id));
  }, []);

  const updateQuantity = useCallback(
    (id: string, deltaOrQuantity: number, isDirectSet = false) => {
      setStockWarning(null);
      setCart((prevCart) => {
        return prevCart
          .map((item) => {
            if (item.id === id) {
              let newQty = isDirectSet ? deltaOrQuantity : item.quantity + deltaOrQuantity;
              const liveMax =
                typeof item.maxStock === "number"
                  ? item.maxStock
                  : resolveItemStock(item, stockMap);
              if (typeof liveMax === "number" && newQty > liveMax) {
                newQty = Math.max(0, liveMax);
                setStockWarning(
                  liveMax <= 0
                    ? `"${item.name}" is currently out of stock.`
                    : `Only ${liveMax} unit(s) of "${item.name}" available in stock.`
                );
              }
              return { ...item, quantity: newQty, maxStock: liveMax };
            }
            return item;
          })
          .filter((item) => item.quantity > 0);
      });
    },
    [resolveItemStock, stockMap]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedCoupon(null);
    try {
      localStorage.removeItem(COUPON_STORAGE_KEY);
    } catch {}
  }, []);

  // Computed values
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.numericPrice * item.quantity, 0);
  const freeShippingThreshold = FREE_SHIPPING_THRESHOLD;
  const shippingRemaining = Math.max(0, freeShippingThreshold - subtotal);
  const freeShippingProgress = Math.min(100, (subtotal / freeShippingThreshold) * 100);

  // Discount & Accessory calculation
  const isSave300 = appliedCoupon === "SAVE300";
  const isFreeAccessory = appliedCoupon === "FREEBELT";
  const discountAmount = isSave300 ? (subtotal > 0 ? Math.min(300, subtotal) : 0) : 0;
  const freeAccessory = isFreeAccessory;

  // Infer currency symbol from stored item price if available
  const currencySymbol = "₹";

  return (
    <CartContext.Provider
      value={{
        cart,
        isOpen,
        openCart,
        closeCart,
        toggleCart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        subtotal,
        freeShippingThreshold,
        shippingRemaining,
        freeShippingProgress,
        currencySymbol,
        appliedCoupon,
        discountAmount,
        freeAccessory,
        applyCoupon,
        removeCoupon,
        stockWarning,
        clearStockWarning,
        refreshStock,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
