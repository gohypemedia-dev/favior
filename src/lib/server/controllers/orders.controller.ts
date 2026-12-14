import * as ordersDal from "@/lib/server/dal/orders.dal";
import * as productsDal from "@/lib/server/dal/products.dal";
import { isShakerCatalogSlug, SHAKER_PRICE, SHAKER_TITLE } from "@/lib/shaker-product";
import { getFitnessProductDetails } from "@/lib/fitness-product-details";
import { canCancelOrder } from "@/lib/order-cancellation";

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

      // 3. Exact legacy alias mapping (only for legacy slugs, never override 300ml/750ml into 700ml)
      if (!product) {
        const candidateKeys = [item.productId, item.slug, item.name]
          .filter(Boolean)
          .map((k) => String(k).toLowerCase());

        const is300mlShaker = candidateKeys.some((k) => k.includes("300ml"));
        const is750mlShaker = candidateKeys.some((k) => k.includes("750ml"));

        if (is300mlShaker) {
          product = await productsDal.getProductBySlug("favior-pro-shaker-300ml");
        } else if (is750mlShaker) {
          product = await productsDal.getProductBySlug("favior-pro-shaker-750ml");
        } else if (
          candidateKeys.some(
            (k) =>
              k === "the-aube" ||
              k === "the-lumen" ||
              k === "favior-pro-series-shaker-700ml-desert-nude" ||
              k.includes("700ml") ||
              k.includes("phantom") ||
              k.includes("dune")
          )
        ) {
          product =
            (await productsDal.getProductBySlug("favior-pro-series-shaker-stealth-black")) ||
            (await productsDal.getProductById("cmwkgoivb0000x8v8pdeyb7l6"));
        } else if (candidateKeys.some((k) => k === "the-havane" || k === "favior-heritage-gym-duffle-bag")) {
          product =
            (await productsDal.getProductBySlug("favior-heritage-gym-duffle-bag-35l")) ||
            (await productsDal.getProductBySlug("favior-heritage-gym-duffle-bag")) ||
            (await productsDal.getProductById("cmwkgw5cg0000rgv8s0ylgnbi"));
        } else if (candidateKeys.some((k) => k === "the-brume" || k === "favior-luxury-gym-towel")) {
          product =
            (await productsDal.getProductBySlug("favior-luxury-gym-towel")) ||
            (await productsDal.getProductById("cmwkefz2o0000fsv8bs8tinhn"));
        } else if (candidateKeys.some((k) => k === "favior-complete-gym-kit")) {
          product =
            (await productsDal.getProductBySlug("favior-complete-gym-kit")) ||
            (await productsDal.getProductById("cmsx3ewtt000m5ghynheewnvi"));
        }
      }

      // 4. Try exact name or slug match against all products in DB
      if (!product) {
        const allProducts = await productsDal.getAllProducts();
        const itemName = (item.name || "").trim().toLowerCase();
        const itemProdId = (item.productId || "").trim().toLowerCase();
        const itemSlug = (item.slug || "").trim().toLowerCase();

        product = allProducts.find((p) => {
          const pName = p.name.trim().toLowerCase();
          const pSlug = p.slug.trim().toLowerCase();
          return (
            (itemName && pName === itemName) ||
            (itemProdId && pSlug === itemProdId) ||
            (itemSlug && pSlug === itemSlug)
          );
        });
      }

      if (!product) {
        throw new Error(`Product not found: ${item.productId || item.name}`);
      }

      const isShaker = isShakerCatalogSlug(product.slug);
      const details = getFitnessProductDetails(product.slug);
      const itemPrice = details ? details.numericPrice
        : isShaker ? Number(SHAKER_PRICE)
        : typeof item.unitPrice === "number" && item.unitPrice > 0
        ? item.unitPrice
        : typeof product.price === "number"
        ? product.price
        : parseFloat(String(product.price).replace(/[^0-9.]/g, "")) || 0;

      return {
        productId: product.id,
        productName: details?.card.name ?? (isShaker ? SHAKER_TITLE : product.name),
        availableStock: typeof product.quantity === "number" ? product.quantity : 0,
        quantity: Math.max(1, item.quantity || 1),
        unitPrice: itemPrice,
      };
    })
  );

  // Aggregate requested quantities per productId and validate inventory before creating order
  const requestedByProduct = new Map<
    string,
    { name: string; available: number; requested: number }
  >();
  for (const item of resolvedItems) {
    const existing = requestedByProduct.get(item.productId);
    if (existing) {
      existing.requested += item.quantity;
    } else {
      requestedByProduct.set(item.productId, {
        name: item.productName,
        available: item.availableStock,
        requested: item.quantity,
      });
    }
  }

  for (const [, info] of requestedByProduct) {
    if (info.available <= 0) {
      throw new Error(`"${info.name}" is currently out of stock.`);
    }
    if (info.requested > info.available) {
      throw new Error(
        `Insufficient stock for "${info.name}". Only ${info.available} left in stock (requested ${info.requested}).`
      );
    }
  }

  const calculatedSubtotal = resolvedItems.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );

  // Preserve the actual total paid at checkout (including discounts/shipping)
  const finalTotal =
    typeof data.total === "number" && Number.isFinite(data.total) && data.total > 0
      ? data.total
      : calculatedSubtotal;

  const { db } = await import("@/lib/db");

  // Atomically decrement inventory and create order inside a single transaction
  const createdOrder = await db.$transaction(async (tx) => {
    for (const [productId, info] of requestedByProduct) {
      const updated = await tx.product.updateMany({
        where: {
          id: productId,
          quantity: { gte: info.requested },
        },
        data: {
          quantity: { decrement: info.requested },
        },
      });
      if (updated.count === 0) {
        throw new Error(
          `Insufficient stock for "${info.name}". Only ${info.available} left in stock.`
        );
      }
    }

    return tx.order.create({
      data: {
        userId: data.userId,
        total: finalTotal,
        shippingAddress: data.shippingAddress,
        items: {
          create: resolvedItems.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
          })),
        },
      },
      include: {
        items: true,
      },
    });
  });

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
  if (existing.status === "CANCELLED" && (canCancelOrder(status) || status === "SHIPPED" || status === "DELIVERED")) {
    throw new Error("A cancelled order cannot be reopened or dispatched.");
  }
  return ordersDal.updateOrderStatus(id, status, existing.status);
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
