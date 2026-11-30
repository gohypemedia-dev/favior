import * as ordersDal from "@/lib/server/dal/orders.dal";
import * as productsDal from "@/lib/server/dal/products.dal";
import { isShakerVariantSlug } from "@/lib/shaker-product";

// ─── List ────────────────────────────────────────────────────────────────────

export async function listOrders(userId?: string) {
  if (userId) {
    return ordersDal.getOrdersByUserId(userId);
  }
  return ordersDal.getAllOrders();
}

// ─── Get One ─────────────────────────────────────────────────────────────────

export async function getOrder(id: string) {
  const order = await ordersDal.getOrderById(id);
  if (!order) throw new Error("Order not found");
  return order;
}

// ─── Create ──────────────────────────────────────────────────────────────────

export async function createOrder(data: ordersDal.CreateOrderInput) {
  if (!data.userId || !data.items || data.items.length === 0) {
    throw new Error("Missing required fields: userId, items (non-empty)");
  }

  // Resolve item product IDs if items were passed by slug or id or name
  const resolvedItems = await Promise.all(
    data.items.map(async (item) => {
      let product = null;

      // 1. Try direct ID lookup
      if (item.productId) {
        product = await productsDal.getProductById(item.productId);
      }

      // 2. Try direct Slug lookup
      if (!product && item.productId) {
        product = await productsDal.getProductBySlug(item.productId);
      }
      if (!product && item.slug) {
        product = await productsDal.getProductBySlug(item.slug);
      }

      // 3. Known product alias mapping (shakers, duffle bags, kits, towels)
      if (!product) {
        const candidateKeys = [item.productId, item.slug, item.name]
          .filter(Boolean)
          .map((k) => String(k).toLowerCase());

        const isShakerItem = candidateKeys.some(
          (k) =>
            k.includes("shaker") ||
            k.includes("phantom") ||
            k.includes("favior-pro") ||
            k.includes("aube") ||
            k.includes("lumen")
        );

        const isDuffleItem = candidateKeys.some(
          (k) => k.includes("duffle") || k.includes("havane") || k.includes("heritage")
        );

        const isKitItem = candidateKeys.some(
          (k) => k.includes("complete") || k.includes("kit") || k.includes("bundle")
        );

        const isTowelItem = candidateKeys.some(
          (k) => k.includes("towel") || k.includes("brume") || k.includes("luxury gym towel")
        );

        if (isShakerItem) {
          product =
            (await productsDal.getProductBySlug("favior-pro-series-shaker-stealth-black")) ||
            (await productsDal.getProductById("cmwkgoivb0000x8v8pdeyb7l6"));
        } else if (isKitItem) {
          product =
            (await productsDal.getProductBySlug("favior-complete-gym-kit")) ||
            (await productsDal.getProductById("cmsx3ewtt000m5ghynheewnvi"));
        } else if (isTowelItem) {
          product =
            (await productsDal.getProductBySlug("favior-luxury-gym-towel")) ||
            (await productsDal.getProductById("cmwkefz2o0000fsv8bs8tinhn"));
        } else if (isDuffleItem) {
          product =
            (await productsDal.getProductBySlug("favior-heritage-gym-duffle-bag-35l")) ||
            (await productsDal.getProductBySlug("favior-heritage-gym-duffle-bag")) ||
            (await productsDal.getProductById("cmwkgw5cg0000rgv8s0ylgnbi"));
        }
      }

      // 4. Try matching against all products in DB by name or partial slug match
      if (!product) {
        const allProducts = await productsDal.getAllProducts();
        const itemName = (item.name || "").toLowerCase();
        const itemProdId = (item.productId || "").toLowerCase();
        const itemSlug = (item.slug || "").toLowerCase();

        product = allProducts.find((p) => {
          const pName = p.name.toLowerCase();
          const pSlug = p.slug.toLowerCase();
          return (
            (itemName && (pName.includes(itemName) || itemName.includes(pName))) ||
            (itemProdId && (pSlug.includes(itemProdId) || itemProdId.includes(pSlug))) ||
            (itemSlug && (pSlug.includes(itemSlug) || itemSlug.includes(pSlug)))
          );
        });

        // 5. If STILL not found, log warning and use fallback only as absolute last resort
        if (!product && allProducts.length > 0) {
          console.warn(
            `[OrderController] Could not find product for: id=${item.productId}, slug=${item.slug}, name=${item.name}. Falling back to default.`
          );
          product = allProducts[0];
        }
      }

      if (!product) {
        throw new Error(`Product not found: ${item.productId || item.name}`);
      }

      const itemPrice = typeof item.unitPrice === "number" && item.unitPrice > 0
        ? item.unitPrice
        : typeof product.price === "number"
        ? product.price
        : parseFloat(String(product.price).replace(/[^0-9.]/g, "")) || 0;

      return {
        productId: product.id,
        quantity: Math.max(1, item.quantity || 1),
        unitPrice: itemPrice,
      };
    })
  );

  const calculatedSubtotal = resolvedItems.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );

  // Preserve the actual total paid at checkout (including discounts/shipping)
  const finalTotal =
    typeof data.total === "number" && Number.isFinite(data.total) && data.total > 0
      ? data.total
      : calculatedSubtotal;

  const createdOrder = await ordersDal.createOrder({
    ...data,
    items: resolvedItems,
    total: finalTotal,
  });

  // Automatically reduce product inventory stock in database
  await Promise.all(
    resolvedItems.map((item) =>
      productsDal.decrementProductStock(item.productId, item.quantity)
    )
  );

  // Increment discount usage count if a discount code or automatic discount was applied
  if (data.discountCode) {
    const discountsDal = await import("@/lib/server/dal/discounts.dal");
    await discountsDal.incrementDiscountUsage(data.discountCode);
  } else if (finalTotal < calculatedSubtotal) {
    const discountsDal = await import("@/lib/server/dal/discounts.dal");
    const allDiscounts = await discountsDal.getAllDiscounts();
    const autoDiscount = allDiscounts.find((d: any) => !d.code);
    if (autoDiscount) {
      await discountsDal.incrementDiscountUsage(autoDiscount.id);
    }
  }

  // Update user phone number if provided
  if (data.phone && data.userId) {
    const { db } = await import("@/lib/db");
    await db.user.update({
      where: { id: data.userId },
      data: { phone: data.phone },
    });
  }

  return createdOrder;
}

// ─── Update Status ───────────────────────────────────────────────────────────

export async function updateOrderStatus(
  id: string,
  status: "PENDING" | "CONFIRMED" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED" | "RETURNED" | "REFUNDED"
) {
  const existing = await ordersDal.getOrderById(id);
  if (!existing) throw new Error("Order not found");
  return ordersDal.updateOrderStatus(id, status);
}

// ─── Return Order ────────────────────────────────────────────────────────────

export async function requestOrderReturn(orderId: string, userId: string, reason: string) {
  const order = await ordersDal.getOrderById(orderId);
  if (!order) throw new Error("Order not found");

  if (order.userId !== userId) {
    throw new Error("Unauthorized to request return for this order");
  }

  if (order.status !== "DELIVERED") {
    throw new Error("Only delivered orders are eligible for return");
  }

  // Check 7-day return policy based on updated_at or created_at
  const deliveredDate = new Date(order.updatedAt || order.createdAt);
  const now = new Date();
  const diffDays = (now.getTime() - deliveredDate.getTime()) / (1000 * 3600 * 24);
  if (diffDays > 7) {
    throw new Error("7-day return window has expired for this order");
  }

  // Update order status to RETURNED
  const updated = await ordersDal.updateOrderStatus(orderId, "RETURNED");

  // Also append return reason to shippingAddress for visibility
  if (reason) {
    const { db } = await import("@/lib/db");
    const currentAddress = order.shippingAddress || "";
    await db.order.update({
      where: { id: orderId },
      data: {
        shippingAddress: `${currentAddress} [Return Reason: ${reason}]`,
      },
    });
  }

  return updated;
}

// ─── Delete ──────────────────────────────────────────────────────────────────

export async function deleteOrder(id: string) {
  const existing = await ordersDal.getOrderById(id);
  if (!existing) throw new Error("Order not found");
  return ordersDal.deleteOrder(id);
}
