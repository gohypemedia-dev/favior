import { db } from "@/lib/db";
import { CANCELLABLE_ORDER_STATUSES } from "@/lib/order-cancellation";

// ─── Queries ─────────────────────────────────────────────────────────────────

export async function getAllOrders() {
  return db.order.findMany({
    include: {
      user: { select: { id: true, name: true, email: true } },
      items: {
        include: {
          product: { select: { id: true, name: true, mainImage: true, slug: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getOrderById(id: string, userId?: string) {
  return db.order.findUnique({
    where: { id, userId },
    include: {
      user: { select: { id: true, name: true, email: true, phone: true } },
      items: {
        include: {
          product: {
            select: { id: true, name: true, mainImage: true, slug: true, price: true },
          },
        },
      },
    },
  });
}

export async function getOrdersByUserId(userId: string) {
  return db.order.findMany({
    where: { userId },
    include: {
      items: {
        include: {
          product: { select: { id: true, name: true, mainImage: true, slug: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

// ─── Mutations ───────────────────────────────────────────────────────────────

export type CreateOrderInput = {
  userId: string;
  total: number;
  shippingAddress?: string;
  phone?: string;
  discountCode?: string;
  items: {
    productId: string;
    quantity: number;
    unitPrice: number;
    name?: string;
    slug?: string;
  }[];
};

export async function createOrder(data: CreateOrderInput) {
  return db.order.create({
    data: {
      userId: data.userId,
      total: data.total,
      shippingAddress: data.shippingAddress,
      items: {
        create: data.items.map((item) => ({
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
}

export async function updateOrderStatus(
  id: string,
  status: "PENDING" | "CONFIRMED" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED" | "RETURNED" | "REFUNDED",
  expectedStatus?: typeof status
) {
  return db.order.update({
    where: { id, status: expectedStatus },
    data: { status },
  });
}

export async function cancelCustomerOrder(id: string, userId: string) {
  return db.$transaction(async (tx) => {
    const updated = await tx.order.updateMany({
      where: { id, userId, status: { in: [...CANCELLABLE_ORDER_STATUSES] } },
      data: { status: "CANCELLED" },
    });
    const order = await tx.order.findUnique({
      where: { id, userId },
      select: { status: true, items: { select: { productId: true, quantity: true } } },
    });
    if (updated.count && order) {
      for (const item of order.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { quantity: { increment: item.quantity } },
        });
      }
    }
    return order?.status;
  });
}

export async function deleteOrder(id: string) {
  return db.order.delete({ where: { id } });
}

export async function countOrders() {
  return db.order.count();
}
