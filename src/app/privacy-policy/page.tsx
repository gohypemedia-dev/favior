import type { Metadata } from "next";
import StorePolicyPage from "@/components/StorePolicyPage";

export const metadata: Metadata = {
  title: "Privacy Policy | FAVIOR",
  description: "How FAVIOR handles information when you use the store, sign in or place an order.",
};

export default function PrivacyPolicyPage() {
  return (
    <StorePolicyPage
      title="Privacy Policy"
      intro="Your privacy matters to us. This policy explains how FAVIOR collects, uses, stores and protects your personal information when you visit our website or make a purchase."
    >
      <section>
        <h2>Information We Collect</h2>
        <p>We may collect the following information when you use our store:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Name, email address and mobile number</li>
          <li>Billing and shipping addresses, where provided</li>
          <li>PIN code and location details, where provided or permitted</li>
          <li>Order and transaction information</li>
          <li>Website browsing and interaction information</li>
          <li>Reviews, newsletter sign-ups and messages you send us</li>
        </ul>
        <p>If you choose Google sign-in, we receive your Google account identifier, email address and name when available.</p>
        <p>Our checkout currently accepts Cash on Delivery. If online payments are offered, the payment provider processes those payments, and FAVIOR does not store complete card details.</p>
      </section>
      <section>
        <h2>How We Use Your Information</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>Manage accounts and process and deliver orders.</li>
          <li>Provide order confirmations and delivery updates.</li>
          <li>Respond to customer queries.</li>
          <li>Process eligible returns, exchanges and refunds.</li>
          <li>Improve website functionality and the shopping experience.</li>
          <li>Send promotional communications where permitted and with appropriate consent.</li>
          <li>Prevent fraudulent transactions and protect our services.</li>
        </ul>
      </section>
      <section>
        <h2>Sharing of Information</h2>
        <p>We may share information needed for store operations with service providers such as:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Payment providers, where applicable</li>
          <li>Logistics and delivery partners</li>
          <li>Hosting, technology and sign-in providers</li>
          <li>Customer support and communication platforms</li>
        </ul>
        <p>We do not sell customers’ personal information to third parties. We may disclose information when required by law.</p>
      </section>
      <section>
        <h2>Location and PIN Code lookup</h2>
        <p>Address data © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>.</p>
        <p>If you select Use My Current Location and grant permission, the store sends your coordinates to the Photon address lookup service to suggest a nearby street address. Your browser may also send coordinates to BigDataCloud to fill in missing city, state or PIN Code details. You can enter those fields manually. If you type a PIN Code, the store sends the code to a postal lookup service to suggest the city and state.</p>
      </section>
      <section>
        <h2>Cookies and Tracking</h2>
        <p>We may use cookies and similar technologies to remember preferences, improve browsing and understand website performance. You can manage cookie preferences in your browser settings.</p>
        <p>We use cookies to keep you signed in. Browser storage can remember your shopping cart, wishlist and coupon. If you sign in during checkout, the browser can temporarily keep the delivery details you entered so you can resume checkout.</p>
      </section>
      <section>
        <h2>Data Security</h2>
        <p>We take reasonable technical and organisational measures to protect customer information against unauthorised access, misuse, loss or disclosure.</p>
      </section>
      <section>
        <h2>Your Rights</h2>
        <p>Subject to applicable law, you can request access to, correction of or deletion of your personal information, and withdraw consent where applicable. You can also update available account and address details in your profile.</p>
        <p>We may need to verify your identity and retain some information for orders, disputes or legal obligations.</p>
      </section>
      <section>
        <h2>Policy Updates</h2>
        <p>We may update this Privacy Policy when necessary. Changes will be published on this page.</p>
      </section>
      <section>
        <h2>Contact for Privacy-Related Queries</h2>
        <p>For privacy questions, requests about your information or to stop receiving store updates, email <a href="mailto:support@favior.com">support@favior.com</a>.</p>
      </section>
    </StorePolicyPage>
  );
}
