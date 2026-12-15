import { RETURNS_LABEL, SHIPPING_LABEL } from "@/lib/storefront-labels";

export const accountSections = [
  {
    title: "Your Orders",
    links: [
      { label: "My Orders", href: "/profile/orders" },
      { label: "Track Orders", href: "/profile/orders" },
      { label: RETURNS_LABEL, href: "/returns" },
      { label: "Buy Again", href: "/profile/orders" },
    ],
  },
  {
    title: "Your Account",
    links: [
      { label: "Profile Details", href: "/profile/settings" },
      { label: "Saved Addresses", href: "/profile/addresses" },
      { label: "Payment Options", href: "/faq#payment-methods" },
      { label: "Sign-In & Security", href: "/profile/settings#change-password" },
    ],
  },
  {
    title: "Your Collection",
    links: [
      { label: "Wishlist & Saved Products", href: "/profile/wishlist" },
      { label: "Reviews & Ratings", href: "/profile/reviews" },
      { label: "Cart", href: "/cart" },
    ],
  },
  {
    title: "Customer Support",
    links: [
      { label: "Contact Us", href: "/contact" },
      { label: "Help Centre", href: "/profile/support" },
      { label: SHIPPING_LABEL, href: "/shipping" },
      { label: RETURNS_LABEL, href: "/returns" },
    ],
  },
];
