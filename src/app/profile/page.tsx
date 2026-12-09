import Link from "next/link";
import { getCurrentUser } from "@/lib/server/dal/auth";
import LogoutButton from "./logout-button";
import styles from "./account.module.css";

const accountSections = [
  {
    title: "Your Orders",
    links: [
      { label: "My Orders", href: "/profile/orders" },
      { label: "Track Orders", href: "/profile/orders" },
      { label: "Returns & Exchanges", href: "/returns" },
      { label: "Buy Again", href: "/profile/orders" },
    ],
  },
  {
    title: "Your Account",
    links: [
      { label: "Profile Details", href: "/profile/settings" },
      { label: "Saved Addresses", href: "/profile/addresses" },
      { label: "Payment Options", href: "/faq#payment-methods" },
      { label: "Login & Security", href: "/profile/settings#change-password" },
    ],
  },
  {
    title: "Your Collection",
    links: [
      { label: "Wishlist & Saved Products", href: "/profile/wishlist" },
      { label: "Reviews & Ratings", href: "/profile/reviews" },
      { label: "Shopping Cart", href: "/cart" },
    ],
  },
  {
    title: "Customer Support",
    links: [
      { label: "Contact Us", href: "/contact" },
      { label: "Help Centre", href: "/profile/support" },
      { label: "Shipping Policy", href: "/shipping" },
      { label: "Return Policy", href: "/returns" },
    ],
  },
];

export default async function ProfileOverviewPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const firstName = user.name.trim().split(/\s+/)[0];

  return (
    <div>
      <header className={styles.welcome}>
        <p className="text-xs font-medium uppercase tracking-wide text-zinc-600">Welcome to Favior</p>
        <h2 className={`${styles.greeting} text-xl font-semibold text-zinc-950`}>
          {firstName ? `Hello, ${firstName}` : "Hello"}
        </h2>
        <Link
          href="/profile/settings"
          className={`${styles.manage} inline-flex min-h-9 items-center rounded-full bg-emerald-100 text-xs font-semibold text-emerald-800 hover:bg-emerald-200 focus-visible:outline-2 focus-visible:outline-offset-2`}
        >
          Manage Account
        </Link>
      </header>

      <nav aria-label="Account shortcuts" className={styles.shortcuts}>
        {accountSections.map(({ title, links }) => (
          <section key={title} className={styles.group}>
            <h3 className={`${styles.groupHeading} text-sm font-semibold uppercase tracking-wide text-zinc-950`}>{title}</h3>
            <ul className={`${styles.links} marker:text-zinc-500`}>
              {links.map(({ label, href }) => (
                <li key={label}>
                  <Link
                    href={href}
                    className={`${styles.shortcut} inline-flex items-center text-sm text-zinc-700 underline-offset-4 hover:text-zinc-950 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2`}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </nav>

      <div className={`${styles.signOut} border-t border-zinc-200`}>
        <LogoutButton />
      </div>
    </div>
  );
}
