import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowUpRight, Check, Headphones, MapPin, Package, ReceiptText } from "lucide-react";
import { db } from "@/lib/db";
import { formatINR } from "@/lib/format-price";
import { getCurrentUser } from "@/lib/server/dal/auth";
import styles from "./tracking.module.css";

const deliverySteps = [
  { status: "PENDING", title: "Order placed", detail: "We received your order." },
  { status: "CONFIRMED", title: "Order confirmed", detail: "Your order has been confirmed." },
  { status: "PROCESSING", title: "Preparing your order", detail: "Your order is being prepared for dispatch." },
  { status: "SHIPPED", title: "Shipped", detail: "Your order has been dispatched." },
  { status: "DELIVERED", title: "Delivered", detail: "Your order has been delivered." },
];

const dateTime = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});

export default async function TrackOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { id } = await params;
  const order = await db.order.findUnique({
    where: { id, userId: user.id },
    select: { status: true, createdAt: true, shippingAddress: true, total: true },
  });
  if (!order) notFound();

  const status = order.status;
  const isCancelled = status === "CANCELLED";
  const isReturn = status === "RETURNED" || status === "REFUNDED";
  const steps = isCancelled
    ? [deliverySteps[0], { status, title: "Order cancelled", detail: "This order will not be shipped." }]
    : isReturn
      ? [deliverySteps[0], { status, title: status === "REFUNDED" ? "Refunded" : "Return requested", detail: status === "REFUNDED" ? "A refund has been recorded for this order." : "Customer care can help with your return." }]
      : deliverySteps;
  const currentIndex = steps.findIndex((step) => step.status === status);
  const currentStep = steps[currentIndex];
  const shippingAddress = order.shippingAddress?.replace(/\[[^\]]+\]/g, "").trim();

  return (
    <section className={styles.tracking} aria-labelledby="tracking-title">
      <header className={styles.header}>
        <div>
          <p className={styles.orderNumber}>Order #{id.slice(-8).toUpperCase()}</p>
          <h2 id="tracking-title">Track your order</h2>
        </div>
        <div className={styles.status} data-cancelled={isCancelled || undefined}>
          <Package size={22} aria-hidden="true" />
          <div>
            <span>Current status</span>
            <strong>{currentStep.title}</strong>
          </div>
        </div>
      </header>

      <div className={styles.grid}>
        <section className={styles.panel} aria-labelledby="progress-title">
          <h3 id="progress-title" className={styles.panelHeading}>Order progress</h3>
          <ol className={styles.timeline} aria-labelledby="progress-title" data-cancelled={isCancelled || undefined}>
            {steps.map((step, index) => (
              <li
                key={step.status}
                className={styles.step}
                data-state={index < currentIndex ? "complete" : index === currentIndex ? "current" : "upcoming"}
                aria-current={index === currentIndex ? "step" : undefined}
              >
                <span className={styles.dot} aria-hidden="true">
                  {index < currentIndex && <Check size={13} strokeWidth={3} />}
                </span>
                <div className={styles.milestone}>
                  <h4>{step.title}</h4>
                  {index <= currentIndex && (
                    <p>{step.status === "PROCESSING" && index < currentIndex ? "Your order was prepared for dispatch." : step.detail}</p>
                  )}
                  {step.status === "PENDING" && (
                    <time dateTime={order.createdAt.toISOString()}>{dateTime.format(order.createdAt)}</time>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>

        <aside className={styles.sidebar} aria-label="Order details and support">
          <section className={styles.panel}>
            <h3 className={styles.panelHeading}><ReceiptText size={19} aria-hidden="true" /> Order details</h3>
            <dl className={styles.details}>
              <div>
                <dt>Order total</dt>
                <dd>{formatINR(order.total)}</dd>
              </div>
            </dl>
            {shippingAddress && !isCancelled && (
              <div className={styles.address}>
                <h4><MapPin size={17} aria-hidden="true" /> Delivery address</h4>
                <p>{shippingAddress}</p>
              </div>
            )}
          </section>
          <Link className={styles.support} href="/contact">
            <Headphones size={20} aria-hidden="true" />
            <span>Contact customer care</span>
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </aside>
      </div>
    </section>
  );
}
