import { RETURNS_LABEL, SHIPPING_LABEL } from "@/lib/storefront-labels";
import type { Metadata } from "next";
import Link from "next/link";
import StorePolicyPage from "@/components/StorePolicyPage";

export const metadata: Metadata = {
  title: "Terms & Conditions | FAVIOR",
  description: "FAVIOR's store terms for accounts, orders, payment, delivery and returns.",
};

const terms = [
  {
    id: "store-use",
    title: "Website Usage",
    content: (
      <>
        <ul className="list-disc space-y-2 pl-5">
          <li>Provide accurate and complete information when placing an order, including your contact and delivery details.</li>
          <li>Use the website lawfully, keep your sign-in credentials secure and refrain from misuse or unauthorised access.</li>
          <li>FAVIOR may restrict access in cases of misuse or fraudulent activity.</li>
        </ul>
        <p>See our <Link href="/privacy-policy">Privacy Policy</Link> for information about how we handle personal data.</p>
      </>
    ),
  },
  {
    id: "prices-and-payment",
    title: "Products and Pricing",
    content: (
      <ul className="list-disc space-y-2 pl-5">
        <li>Product images are intended to represent the actual products. Colors may vary slightly depending on screen settings.</li>
        <li>Product specifications, availability and prices may change from time to time.</li>
        <li>Prices are displayed in Indian rupees (INR). Checkout indicates how applicable taxes are included or charged and displays delivery charges, applied discounts and the order total.</li>
        <li>Offers may have eligibility requirements.</li>
      </ul>
    ),
  },
  {
    id: "accounts-and-orders",
    title: "Orders and Payments",
    content: (
      <ul className="list-disc space-y-2 pl-5">
        <li>Orders are subject to product availability, delivery serviceability and successful payment confirmation where advance payment applies. For Cash on Delivery orders, payment is due when the order arrives.</li>
        <li>Dispatch depends on stock availability and completion of any required transaction verification, even after an order is confirmed.</li>
        <li>Subject to applicable law, FAVIOR may cancel orders due to pricing errors, suspected fraud or stock unavailability.</li>
        <li>We will inform customers of relevant cancellations and eligible refunds using the contact details provided.</li>
      </ul>
    ),
  },
  {
    id: "shipping-and-returns",
    title: SHIPPING_LABEL,
    content: (
      <p>Orders are governed by the <Link href="/shipping">{SHIPPING_LABEL}</Link> published on our website.</p>
    ),
  },
  {
    id: "returns-and-refunds",
    title: RETURNS_LABEL,
    content: (
      <p>Returns, exchanges and refunds are governed by our <Link href="/returns">{RETURNS_LABEL}</Link>.</p>
    ),
  },
  {
    id: "intellectual-property",
    title: "Intellectual Property",
    content: (
      <>
        <p>Website content, including logos, product images, graphics, text, branding and designs, belongs to FAVIOR or its respective licensors.</p>
        <p>Unauthorised copying, reproduction, distribution or commercial use is prohibited.</p>
      </>
    ),
  },
  {
    id: "limitation-of-liability",
    title: "Limitation of Liability",
    content: (
      <p>FAVIOR takes reasonable steps to maintain website accuracy and service reliability. Any consumer rights or liabilities that cannot be excluded under applicable law remain in effect.</p>
    ),
  },
  {
    id: "changes-to-terms",
    title: "Changes to Terms",
    content: (
      <p>FAVIOR may update these Terms and Conditions from time to time. Updated terms will be published on this page.</p>
    ),
  },
  {
    id: "governing-law",
    title: "Governing Law",
    content: (
      <p>These Terms and Conditions are governed by the laws of India, subject to applicable consumer protection and other relevant laws.</p>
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
      intro="Welcome to FAVIOR. By accessing or using our website, you agree to these Terms and Conditions."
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
