"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { CartIcon } from "@/components/ui/cart-icon";
import { ChevronDown, Flame, LogOut } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { authClient } from "@/lib/auth-client";
import { accountSections } from "@/lib/account-sections";
import { getLoginHref } from "@/lib/auth-redirect";
import { collectionCategories } from "./collection/collectionData";
import type { CollectionCategory } from "@/types/collection";
import NavbarDeliveryLocation from "./NavbarDeliveryLocation";
import accountMenu from "./NavbarAccountMenu.module.css";

const shopCategorySlugs = ["shakers", "duffle-bags", "gym-towels", "bundles"];
const defaultCollectionCategories = collectionCategories.filter(({ slug }) => slug === "all" || shopCategorySlugs.includes(slug));
const bestsellersHref = "/#bestsellers";

const CollectionsIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <circle cx="6" cy="6" r="3.5" />
    <circle cx="18" cy="6" r="3.5" />
    <circle cx="6" cy="18" r="3.5" />
    <circle cx="18" cy="18" r="3.5" />
  </svg>
);

const SearchIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={1.5}
    className="w-[16px] h-[16px] sm:w-[17px] sm:h-[17px]"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
    />
  </svg>
);

const HeartIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={1.5}
    className="w-[16px] h-[16px] sm:w-[17px] sm:h-[17px]"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"
    />
  </svg>
);

const UserIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={1.5}
    aria-hidden="true"
    className="w-[16px] h-[16px] sm:w-[17px] sm:h-[17px]"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z"
    />
  </svg>
);

type NavbarProps = {
  loginHref?: string;
  onLoginClick?: () => void;
  collectionLinks?: CollectionCategory[];
  submittedSearch?: string;
};

export function CollectionNavbar({ collectionLinks }: Pick<NavbarProps, "collectionLinks">) {
  const searchParams = useSearchParams();
  return <Navbar collectionLinks={collectionLinks} submittedSearch={searchParams.get("search") ?? ""} />;
}

export default function Navbar({ loginHref = "/login", onLoginClick, collectionLinks = defaultCollectionCategories, submittedSearch = "" }: NavbarProps = {}) {
  const [isVisible, setIsVisible] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchVisibility, setSearchVisibility] = useState<{ query: string; open: boolean } | null>(null);
  const [menuSearchOpen, setMenuSearchOpen] = useState(false);
  const [searchDraft, setSearchDraft] = useState<{ query: string; value: string } | null>(null);
  const searchOpen = searchVisibility?.query === submittedSearch ? searchVisibility.open : Boolean(submittedSearch.trim());
  const searchQuery = searchDraft?.query === submittedSearch ? searchDraft.value : submittedSearch;
  const setSearchOpen = (open: boolean) => setSearchVisibility({ query: submittedSearch, open });
  const setSearchQuery = (value: string) => setSearchDraft({ query: submittedSearch, value });
  const router = useRouter();
  const { totalItems, openCart } = useCart();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(true);
    setSearchQuery(q);
    setMenuSearchOpen(false);
    setMobileMenuOpen(false);
    const href = q ? `/collections?search=${encodeURIComponent(q)}` : "/collections";
    if (window.location.pathname === "/collections") {
      window.history.pushState(null, "", href);
    } else {
      router.push(href);
    }
  };
  const { totalItems: wishlistTotalItems, openWishlist } = useWishlist();
  const { data } = authClient.useSession();
  const user = data?.user;
  const firstName = user?.name?.trim().split(/\s+/)[0];
  const accountHref = user ? (user.role === "ADMIN" ? "/dashboard" : "/profile") : loginHref;
  const lastScrollY = useRef(0);
  const ticking = useRef(false);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const updateScroll = () => {
      const currentScrollY = window.scrollY;
      const diff = currentScrollY - lastScrollY.current;

      if (currentScrollY <= 20) {
        setIsVisible(true);
        setIsScrolled(false);
      } else {
        setIsScrolled(true);

        if (diff > 8 && currentScrollY > 100) {
          setIsVisible(false);
        } else if (diff < -8) {
          setIsVisible(true);
        }
      }

      lastScrollY.current = currentScrollY;
      ticking.current = false;
    };

    const handleScroll = () => {
      if (!ticking.current) {
        window.requestAnimationFrame(updateScroll);
        ticking.current = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <header
        className={`aesop-header ${isScrolled ? "is-scrolled" : ""
          } ${isVisible || searchOpen ? "nav-visible" : "nav-hidden"}`}
      >
        <div className="aesop-nav-top">
          <div className="nav-start flex h-full min-w-0 items-center lg:gap-2 xl:gap-4">
            <button
              type="button"
              aria-label="Toggle navigation menu"
              onClick={() => {
                setSearchOpen(false);
                setMenuSearchOpen(false);
                setMobileMenuOpen(!mobileMenuOpen);
              }}
              className="mobile-menu-toggle flex items-center justify-center p-1 sm:p-2 text-zinc-900 lg:hidden cursor-pointer"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                )}
              </svg>
            </button>

            <NavbarDeliveryLocation />

            <div className="nav-left nav-desktop-left hidden lg:flex">
              <ul className="nav-category-links">
                <li>
                  <Link href={bestsellersHref}>
                    <Flame size={15} aria-hidden="true" />
                    Bestsellers
                  </Link>
                </li>
                <li>
                  <Link href="/collections">
                    <CollectionsIcon />
                    Collections
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Logo Centered */}
          <Link
            href="/"
            className="nav-logo-centered flex items-center justify-center"
          >
            <img
              src="/FAVIOR BLACK LOGO.png"
              alt="Favior Logo"
              className="h-4 sm:h-6 md:h-7 max-w-[95px] sm:max-w-none w-auto object-contain"
            />
          </Link>

          {/* Right Section: Search Icon, Account Icon, Cart Icon */}
          <div className="nav-right flex items-center justify-end gap-0.5 sm:gap-1">
            {/* Search Icon */}
            <div className="nav-search-trigger relative flex items-center justify-center">
              <button
                type="button"
                aria-label="Search"
                aria-expanded={searchOpen}
                aria-controls="navbar-search"
                onClick={() => setSearchOpen(!searchOpen)}
                className="nav-icon-link flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 cursor-pointer text-zinc-900 hover:opacity-60 transition-opacity"
                title="Search"
              >
                <SearchIcon />
              </button>
            </div>

            <div className="nav-account-trigger group relative flex min-w-0 items-center justify-center">
              <Link
                href={accountHref}
                onClick={user ? undefined : onLoginClick}
                className="nav-icon-link flex h-6 w-6 items-center justify-center sm:h-8 sm:w-8 lg:h-11 lg:w-auto lg:gap-2 lg:rounded-lg lg:px-2.5 lg:hover:bg-zinc-100"
                aria-label="Account & Wishlist"
              >
                <UserIcon />
                <span className="block min-w-0 text-left">
                  <span className="block max-w-32 truncate text-[11px] leading-tight text-zinc-600">
                    {firstName ? `Hello, ${firstName}` : user ? "Welcome back" : "Hello, sign in"}
                  </span>
                  <span className="flex items-center gap-1 text-[11px] leading-tight font-semibold whitespace-nowrap lg:text-[13px]">
                    Account &amp; Wishlist <ChevronDown size={13} aria-hidden="true" className="hidden lg:block" />
                  </span>
                </span>
              </Link>
              <div className={`invisible absolute top-full right-0 z-50 hidden opacity-0 transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100 lg:block ${accountMenu.hoverOffset}`}>
                <div className={accountMenu.panel}>
                  <div className={accountMenu.header}>
                    <Link href={accountHref} onClick={user ? undefined : onLoginClick} className={accountMenu.primaryAction}>
                      {user ? "My account" : "Sign In"}
                    </Link>
                    {user ? (
                      <button type="button" onClick={() => authClient.signOut().then(() => window.location.reload())} className={accountMenu.secondaryAction}>
                        <LogOut size={15} aria-hidden="true" /> Sign Out
                      </button>
                    ) : (
                      <Link href="/signup" className={accountMenu.secondaryAction}>Create Account</Link>
                    )}
                  </div>
                  <nav aria-label="Account shortcuts" className={accountMenu.shortcuts} data-lenis-prevent>
                    {accountSections.map(({ title, links }) => (
                      <section key={title} className={accountMenu.section}>
                        <h2>{title}</h2>
                        <ul>
                          {links.map(({ label, href }) => (
                            <li key={label}>
                              <Link
                                href={!user && href.startsWith("/profile/") ? getLoginHref(href) : href}
                                className={accountMenu.shortcut}
                              >
                                {label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </section>
                    ))}
                  </nav>
                </div>
              </div>
            </div>

            {/* Wishlist Icon */}
            <button
              type="button"
              onClick={openWishlist}
              className="nav-wishlist-trigger nav-cart-badge flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 text-zinc-900 hover:opacity-60 transition-opacity relative cursor-pointer"
              aria-label="View Wishlist"
              title="View Wishlist"
            >
              <HeartIcon />
              {wishlistTotalItems > 0 && <span className="cart-count">{wishlistTotalItems}</span>}
            </button>

            {/* Cart Icon: Only show count badge when totalItems > 0 */}
            <button
              type="button"
              onClick={openCart}
              className="nav-bag-trigger nav-cart-badge flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 text-zinc-900 hover:opacity-60 transition-opacity relative cursor-pointer"
              aria-label="View Cart"
              title="View Cart"
            >
              <CartIcon className="size-4 sm:size-[17px]" />
              {totalItems > 0 && <span className="cart-count">{totalItems}</span>}
            </button>
          </div>
        </div>

        {/* Navbar search panel */}
        {searchOpen && (
          <div
            id="navbar-search"
            className="nav-search-panel"
            style={{
              width: "100%",
              borderTop: "1px solid #e5e5e5",
              backgroundColor: "#ffffff",
              boxShadow: "0 8px 24px rgba(0, 0, 0, 0.06)",
            }}
          >
            <form
              className="nav-search-form"
              onSubmit={handleSearchSubmit}
              style={{
                maxWidth: "720px",
                width: "100%",
                margin: "0 auto",
                display: "flex",
                alignItems: "center",
                backgroundColor: "#fafafa",
                border: "1.5px solid #d4d4d8",
                borderRadius: "8px",
                boxSizing: "border-box",
              }}
            >
              <span className="nav-search-leading" aria-hidden="true">
                <SearchIcon />
              </span>
              <input
                type="search"
                aria-label="Search products"
                className="nav-search-field"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products"
                autoFocus={!submittedSearch}
                style={{
                  flex: 1,
                  backgroundColor: "transparent",
                  border: "none",
                  outline: "none",
                  fontWeight: 500,
                  color: "#111111",
                  minWidth: 0,
                }}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="nav-search-clear"
                  onClick={() => setSearchQuery("")}
                  style={{
                    background: "none",
                    border: "none",
                    fontSize: "11px",
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                    color: "#71717a",
                    cursor: "pointer",
                    padding: "4px 6px",
                  }}
                >
                  Clear
                </button>
              )}
              <button
                type="submit"
                className="nav-search-submit"
                aria-label="Submit search"
                style={{
                  backgroundColor: "#111111",
                  color: "#ffffff",
                  fontSize: "11px",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.12em",
                  borderRadius: "6px",
                  border: "none",
                  cursor: "pointer",
                  flexShrink: 0,
                }}
              >
                <span>Search</span>
                <SearchIcon />
              </button>
              <button
                type="button"
                className="nav-search-close"
                onClick={() => {
                  setSearchOpen(false);
                  setSearchDraft(null);
                }}
                aria-label="Close search"
                style={{
                  background: "none",
                  border: "none",
                  color: "#71717a",
                  cursor: "pointer",
                  fontSize: "16px",
                  lineHeight: 1,
                  flexShrink: 0,
                }}
              >
                ✕
              </button>
            </form>
          </div>
        )}
      </header>

      {/* Mobile Navigation Drawer - Matches exact evrydae.com inspect specs (24px 20px 32px) */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-[120] bg-black/40 backdrop-blur-xs lg:hidden transition-opacity"
          onClick={() => setMobileMenuOpen(false)}
        >
          <nav
            className="absolute left-0 top-0 flex h-full w-[85vw] max-w-[380px] flex-col justify-between gap-0 bg-white shadow-2xl overflow-y-auto"
            style={{
              paddingTop: "24px",
              paddingBottom: "32px",
              paddingLeft: "20px",
              paddingRight: "20px",
              boxSizing: "border-box"
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              {/* Row 1: MENU Header with Close Button */}
              <div className="flex items-center justify-between h-[54px] border-b border-zinc-100">
                <span className="text-[13px] font-medium uppercase tracking-[0.08em] text-zinc-600">
                  MENU
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1 text-zinc-500 hover:text-black cursor-pointer transition-colors"
                  aria-label="Close menu"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <Link
                href={accountHref}
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (!user) onLoginClick?.();
                }}
                className="flex min-h-[54px] items-center justify-between gap-2 border-b border-zinc-100 text-[13px] font-medium uppercase tracking-[0.08em] text-zinc-900 hover:text-black"
              >
                <span className="truncate">{user?.name ? `Hi, ${user.name}` : "My account"}</span>
                <span className="shrink-0"><UserIcon /></span>
              </Link>

              {/* Search row */}
              <div className="border-b border-zinc-100">
                {menuSearchOpen ? (
                  <form onSubmit={handleSearchSubmit} className="flex items-center justify-between h-[54px] gap-2">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="SEARCH PRODUCTS..."
                      autoFocus
                      className="w-full bg-transparent text-[13px] font-medium uppercase tracking-[0.08em] text-zinc-900 outline-none placeholder:text-zinc-400"
                    />
                    <button
                      type="submit"
                      aria-label="Submit search"
                      className="text-zinc-700 hover:text-black p-1 cursor-pointer"
                    >
                      <SearchIcon />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuSearchOpen(false);
                        setSearchQuery("");
                      }}
                      className="text-zinc-400 hover:text-black text-xs font-bold p-1 cursor-pointer"
                    >
                      ✕
                    </button>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => setMenuSearchOpen(true)}
                    className="w-full flex items-center justify-between h-[54px] text-[13px] font-medium uppercase tracking-[0.08em] text-zinc-600 hover:text-zinc-900 transition-colors cursor-pointer"
                  >
                    <span>SEARCH</span>
                    <SearchIcon />
                  </button>
                )}
              </div>

              <div className="flex flex-col">
                <Link
                  href={bestsellersHref}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex h-[54px] items-center gap-2 border-b border-zinc-100 text-[13px] font-semibold uppercase tracking-[0.08em] text-zinc-600 transition-colors hover:text-zinc-900"
                >
                  <Flame size={15} aria-hidden="true" />
                  Bestsellers
                </Link>
                <details className="group border-b border-zinc-100">
                  <summary className="flex h-[54px] cursor-pointer list-none items-center justify-between text-[13px] font-semibold uppercase tracking-[0.08em] text-zinc-600 transition-colors hover:text-zinc-900 [&::-webkit-details-marker]:hidden">
                    <span className="flex items-center gap-2">
                      <CollectionsIcon />
                      Collections
                    </span>
                    <ChevronDown size={14} aria-hidden="true" className="text-zinc-400 transition-transform group-open:rotate-180" />
                  </summary>
                  <ul className="pb-2 pl-3">
                    {collectionLinks.map(({ name, slug }) => (
                      <li key={slug}>
                        <Link
                          href={slug === "all" ? "/collections" : `/collections/${slug}`}
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex min-h-11 items-center text-[13px] font-medium text-zinc-600 hover:text-zinc-900"
                        >
                          {name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </details>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openWishlist();
                  }}
                  className="flex items-center justify-between h-[54px] border-b border-zinc-100 text-[13px] font-medium uppercase tracking-[0.08em] text-zinc-600 hover:text-zinc-900 transition-colors cursor-pointer w-full text-left"
                >
                  <span>WISHLIST ({wishlistTotalItems})</span>
                  <HeartIcon />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openCart();
                  }}
                  className="flex items-center justify-between h-[54px] border-b border-zinc-100 text-[13px] font-medium uppercase tracking-[0.08em] text-zinc-600 hover:text-zinc-900 transition-colors cursor-pointer w-full text-left"
                >
                  <span>MY CART ({totalItems})</span>
                  <CartIcon className="size-4 sm:size-[17px]" />
                </button>
              </div>
            </div>

            <div className={accountMenu.mobileFooter}>
              {user && (
                <button type="button" className={accountMenu.mobileLogout} onClick={() => authClient.signOut().then(() => window.location.reload())}>
                  <span>Sign Out</span>
                  <LogOut size={17} aria-hidden="true" />
                </button>
              )}
              <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-zinc-400 text-center">
                FAVIOR
              </p>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
