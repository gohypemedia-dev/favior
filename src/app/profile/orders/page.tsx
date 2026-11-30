import { getCurrentUser } from "@/lib/server/dal/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import Link from "next/link";
import { Package } from "lucide-react";
import { OrderListClient } from "./order-list-client";

export default async function MyOrdersPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const orders = await db.order.findMany({
    where: { userId: user.id },
    include: {
      items: {
        include: {
          product: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <>
      <h2 style={{ fontSize: "18px", fontWeight: "bold", textTransform: "uppercase", letterSpacing: "0.05em", color: "#18181b", margin: "0 0 32px 0", display: "flex", alignItems: "center", gap: "8px" }}>
        <Package size={20} /> My Orders
      </h2>

      {orders.length === 0 ? (
        <div style={{ backgroundColor: "#fafafa", border: "1px solid #f4f4f5", borderRadius: "2px", padding: "48px", textAlign: "center" }}>
          <p style={{ fontSize: "14px", color: "#71717a", marginBottom: "24px" }}>You haven't placed any orders yet.</p>
          <Link href="/all-products" style={{ display: "inline-block", backgroundColor: "#000", color: "#fff", fontSize: "11px", fontWeight: "bold", textTransform: "uppercase", letterSpacing: "0.1em", padding: "16px 32px", textDecoration: "none" }}>
            Start Shopping
          </Link>
        </div>
      ) : (
        <OrderListClient
          initialOrders={orders.map((o) => ({
            id: o.id,
            total: o.total,
            status: o.status,
            createdAt: o.createdAt.toISOString(),
            shippingAddress: o.shippingAddress,
            items: o.items.map((i) => ({
              id: i.id,
              quantity: i.quantity,
              unitPrice: i.unitPrice,
              product: {
                id: i.product.id,
                name: i.product.name,
                mainImage: i.product.mainImage,
                slug: i.product.slug,
              },
            })),
          }))}
        />
      )}
    </>
  );
}
