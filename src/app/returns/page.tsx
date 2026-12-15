import { RETURN_EXCHANGE_WINDOW_DAYS } from "@/lib/order-returns";
import { RETURNS_LABEL } from "@/lib/storefront-labels";
import StorePolicyPage from "@/components/StorePolicyPage";

const contents = [
  { id: "return-eligibility", title: "Return Eligibility" },
  { id: "exchange-policy", title: "Exchange Policy" },
  { id: "damaged-or-incorrect-products", title: "Damaged or Incorrect Products" },
  { id: "refund-policy", title: "Refund Policy" },
  { id: "non-returnable-products", title: "Non-Returnable Products" },
  { id: "request-a-return-or-exchange", title: "How to Request a Return or Exchange" },
] as const;

export default function ReturnsPage() {
  return (
    <StorePolicyPage
      title={RETURNS_LABEL}
      intro="At FAVIOR, customer satisfaction is important to us. We want you to have a smooth shopping experience."
      contents={contents}
    >
      <section id={contents[0].id}>
        <h2>{contents[0].title}</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>Products can be returned within {RETURN_EXCHANGE_WINDOW_DAYS} days of delivery, subject to eligibility.</li>
          <li>Products must be unused, undamaged and returned with their original packaging, tags and accessories.</li>
          <li>Products showing signs of use, damage caused by the customer or missing components may not qualify.</li>
        </ul>
      </section>

      <section id={contents[1].id}>
        <h2>{contents[1].title}</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>Customers can request an exchange for eligible products within {RETURN_EXCHANGE_WINDOW_DAYS} days of delivery, subject to stock availability.</li>
          <li>Exchanges may be requested for defective, damaged or incorrect products.</li>
          <li>The replacement product will be dispatched after the returned product is reviewed and approved.</li>
        </ul>
      </section>

      <section id={contents[2].id}>
        <h2>{contents[2].title}</h2>
        <p>If you receive a damaged, defective or incorrect product:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>Contact us within 48 hours of delivery.</li>
          <li>Share your order number and clear photographs or an unboxing video, where available.</li>
          <li>Our team will review the request and guide you through the next steps.</li>
        </ul>
      </section>

      <section id={contents[3].id}>
        <h2>{contents[3].title}</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>Approved refunds will be processed to the original payment method or another agreed method.</li>
          <li>Refund processing may take 5–7 business days after approval.</li>
          <li>Any applicable shipping charges will be handled according to the approved refund policy.</li>
        </ul>
      </section>

      <section id={contents[4].id}>
        <h2>{contents[4].title}</h2>
        <p>Products that are used, damaged after delivery due to customer handling, or returned without original packaging may not qualify for returns.</p>
      </section>

      <section id={contents[5].id}>
        <h2>{contents[5].title}</h2>
        <p>Email <a href="mailto:returns@favior.com">returns@favior.com</a> with:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>Order ID</li>
          <li>Product name</li>
          <li>Reason for the return or exchange</li>
          <li>Supporting photographs, if applicable</li>
        </ul>
        <p>Our customer support team will assist you.</p>
      </section>
    </StorePolicyPage>
  );
}
