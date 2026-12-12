import type { Metadata } from "next";
import StorePolicyPage from "@/components/StorePolicyPage";

export const metadata: Metadata = {
  title: "Privacy Policy | FAVIOR",
  description: "How FAVIOR handles information when you use the store, sign in or place an order.",
};

export default function PrivacyPolicyPage() {
  return (
    <StorePolicyPage title="Privacy Policy" intro="This policy explains how FAVIOR handles your information when you use our online store.">
      <section>
        <h2>Information we collect</h2>
        <p>We receive information you provide when you create an account, place an order, save an address, submit a review, sign up for updates or contact us. This can include your name, email address, phone number, delivery address, order details and the content you send us. If you choose Google sign-in, we receive your Google account identifier, email address and name when available.</p>
      </section>
      <section>
        <h2>How we use and share information</h2>
        <p>We use this information to manage accounts, fulfil orders, arrange deliveries, handle returns, reply to enquiries and operate the store. We use the email address you provide for store updates when you sign up for them.</p>
        <p>Services that support store operations may process the information needed for hosting, sign-in or delivery. We may also disclose information when required by law.</p>
      </section>
      <section>
        <h2>Location and PIN Code lookup</h2>
        <p>Address data © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>.</p>
        <p>If you select Use My Current Location and grant permission, the store sends your coordinates to the Photon address lookup service to suggest a nearby street address. Your browser may also send coordinates to BigDataCloud to fill in missing city, state or PIN Code details. You can enter those fields manually. If you type a PIN Code, the store sends the code to a postal lookup service to suggest the city and state.</p>
      </section>
      <section>
        <h2>Cookies and browser storage</h2>
        <p>We use cookies to keep you signed in. Browser storage can remember your shopping bag, wishlist and coupon. If you sign in during checkout, the browser can temporarily keep the delivery details you entered so you can resume checkout.</p>
      </section>
      <section>
        <h2>Privacy requests</h2>
        <p>You can update available account and address details in your profile. For questions, requests to access, correct or delete information, or to stop receiving store updates, email <a href="mailto:support@favior.com">support@favior.com</a>. We may need to verify your identity and retain some information for orders, disputes or legal obligations.</p>
      </section>
    </StorePolicyPage>
  );
}
