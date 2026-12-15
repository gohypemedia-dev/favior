import { getStorefrontProductName } from "@/lib/fitness-product-details";
import { getCurrentUser } from "@/lib/server/dal/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { isWithinReturnWindow } from "@/lib/order-returns";
import Link from "next/link";
import { Package } from "lucide-react";
import { OrderListClient } from "./order-list-client";
import styles from "../account.module.css";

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
      <h2 className={styles.ordersTitle}>
        <Package size={20} aria-hidden="true" /> My Orders
      </h2>

      {orders.length === 0 ? (
        <div className={styles.emptyOrders}>
          <p className="text-sm text-zinc-600">You haven&apos;t placed any orders yet.</p>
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
            eligibleForReturn: o.status === "DELIVERED" && isWithinReturnWindow(o.updatedAt),
            shippingAddress: o.shippingAddress,
            items: o.items.map((i) => ({
              id: i.id,
              quantity: i.quantity,
              unitPrice: i.unitPrice,
              product: {
                id: i.product.id,
                name: getStorefrontProductName(i.product.name, i.product.slug),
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
