export const faqCategories = [
  "All",
  "Orders & Payments",
  "Shipping & Delivery",
  "Products",
  "Returns & Refunds",
  "Account & Support",
] as const;

type FaqEntry = {
  id?: string;
  category: Exclude<(typeof faqCategories)[number], "All">;
  q: string;
  a: string;
  link?: { href: string; label: string };
};

export const faqs: FaqEntry[] = [
  {
    category: "Orders & Payments",
    q: "How can I place an order?",
    a: "Browse our collection, select a product and an available variant, then add it to your cart. Proceed to checkout to complete your order.",
    link: { href: "/collections", label: "Browse collections" },
  },
  {
    id: "payment-methods",
    category: "Orders & Payments",
    q: "What payment methods do you accept?",
    a: "FAVIOR currently accepts Cash on Delivery (COD). The available payment method is shown at checkout.",
  },
  {
    category: "Orders & Payments",
    q: "Can I modify or cancel my order?",
    a: "Contact our support team as soon as possible. Changes or cancellations may not be possible once the order has been dispatched.",
    link: { href: "/contact", label: "Contact us" },
  },
  {
    category: "Shipping & Delivery",
    q: "How long will my order take to arrive?",
    a: "Estimated delivery within India is 2–5 business days for metro cities, 4–7 for other cities, and 5–10 for remote locations. Timelines vary by delivery location and courier partner.",
    link: { href: "/shipping", label: "Shipping & Delivery" },
  },
  {
    category: "Shipping & Delivery",
    q: "How can I track my order?",
    a: "Once dispatched, you will receive a tracking link through your registered email or mobile number.",
  },
  {
    category: "Shipping & Delivery",
    q: "Do you offer free shipping?",
    a: "Domestic shipping is free on orders with a subtotal of ₹1,999 or more. Orders below ₹1,999 have a ₹500 shipping fee, shown at checkout.",
  },
  {
    category: "Shipping & Delivery",
    q: "Can I use my current location during checkout?",
    a: "Yes. If your browser allows location access, select Use My Current Location to fill available address details. You can also enter your PIN code manually.",
  },
  {
    category: "Shipping & Delivery",
    q: "Do you ship internationally?",
    a: "International shipping is available to select countries. Applicable shipping charges are displayed at checkout.",
    link: { href: "/shipping", label: "Shipping & Delivery" },
  },
  {
    category: "Products",
    q: "Are FAVIOR products available in different colours?",
    a: "Selected products are available in multiple colours. The available options are shown on the respective product pages.",
  },
  {
    category: "Products",
    q: "How do I know the product capacity and specifications?",
    a: "Check the description and product details for capacity, dimensions, materials and other specifications where available.",
  },
  {
    category: "Products",
    q: "How should I clean my FAVIOR shaker?",
    a: "Follow the cleaning and care instructions on the product page and packaging.",
  },
  {
    category: "Returns & Refunds",
    q: "Can I return a product?",
    a: "Eligible products can be returned within 7 days of delivery. Check our policy for item condition and packaging requirements.",
    link: { href: "/returns", label: "Exchange & Returns policy" },
  },
  {
    category: "Returns & Refunds",
    q: "What if I receive a damaged product?",
    a: "Contact returns@favior.com within 48 hours of delivery with your order details and clear photos or an unboxing video, where available.",
  },
  {
    category: "Returns & Refunds",
    q: "How long do refunds take?",
    a: "Refund processing may take 5–7 business days after approval. The time for the refund to appear can vary by payment provider.",
  },
  {
    category: "Returns & Refunds",
    q: "How do I start a return or exchange?",
    a: "Email returns@favior.com with your order ID, product name, reason for the request and supporting photographs, if applicable.",
    link: { href: "/returns", label: "Exchange & Returns policy" },
  },
  {
    category: "Account & Support",
    q: "Do I need an account to purchase?",
    a: "You can browse products and add them to your cart without an account. To place an order, sign in or create an account at checkout.",
  },
  {
    category: "Account & Support",
    q: "How can I contact FAVIOR?",
    a: "Use our Contact Us page or email support@favior.com.",
    link: { href: "/contact", label: "Contact us" },
  },
];
