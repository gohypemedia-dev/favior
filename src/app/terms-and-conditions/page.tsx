import type { Metadata } from "next";
import Link from "next/link";
import StorePolicyPage from "@/components/StorePolicyPage";

export const metadata: Metadata = {
  title: "Terms & Conditions | FAVIOR",
  description: "FAVIOR's store terms for accounts, orders, payment, delivery and returns.",
};

const terms = [
  {
    id: "accounts-and-orders",
    title: "Accounts and orders",
    content: (
      <p>Provide accurate contact and delivery details and keep your sign-in credentials secure. Orders depend on product availability and delivery serviceability. If we cannot fulfil an order, we will contact you using the details you provided.</p>
    ),
  },
  {
    id: "prices-and-payment",
    title: "Prices, offers and payment",
    content: (
      <p>Prices are shown in Indian rupees. Review the items, any applied discount, delivery charges and order total at checkout before placing your order. Offers may have eligibility requirements. The available payment method is shown at checkout. For Cash on Delivery orders, pay the amount due when the order arrives.</p>
    ),
  },
  {
    id: "shipping-and-returns",
    title: "Shipping, exchanges and returns",
    content: (
      <p>See <Link href="/shipping">Shipping &amp; Delivery</Link> for delivery information and <Link href="/returns">Exchange &amp; Returns</Link> for eligibility and instructions. These terms do not limit your rights under applicable consumer protection law.</p>
    ),
  },
  {
    id: "store-use",
    title: "Use of the store",
    content: (
      <p>Use the site lawfully. Do not submit false information, interfere with the store or access another customer’s account without permission. Read our <Link href="/privacy-policy">Privacy Policy</Link> to understand how we handle personal information.</p>
    ),
  },
  {
    id: "order-support",
    title: "Order support",
    content: (
      <p>For questions about these terms or help with an order, email <a href="mailto:support@favior.com">support@favior.com</a>. Include your order number if you have one.</p>
    ),
  },
];

export default function TermsAndConditionsPage() {
  return (
    <StorePolicyPage
      title="Terms & Conditions"
      intro="These terms apply when you use the FAVIOR online store or place an order."
      contents={terms}
    >
      {terms.map(({ id, title, content }) => (
        <section key={id} id={id}>
          <h2>{title}</h2>
          {content}
        </section>
      ))}
    </StorePolicyPage>
  );
}
