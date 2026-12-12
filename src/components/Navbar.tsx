"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { authClient } from "@/lib/auth-client";
import NavbarDeliveryLocation from "./NavbarDeliveryLocation";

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

const BagIcon = () => (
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
      d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007Z"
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

export default function Navbar({ loginHref = "/login", onLoginClick }: {
  loginHref?: string;
  onLoginClick?: () => void;
} = {}) {
  const [isVisible, setIsVisible] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuSearchOpen, setMenuSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();
  const { totalItems, openCart } = useCart();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    setMenuSearchOpen(false);
    setMobileMenuOpen(false);
    if (q) {
      router.push(`/collections?search=${encodeURIComponent(q)}`);
    } else {
      router.push("/collections");
    }
  };
  const { totalItems: wishlistTotalItems, openWishlist } = useWishlist();
  const { data, isPending } = authClient.useSession();
  const lastScrollY = useRef(0);
  const ticking = useRef(false);

  const handleShakersClick = (e: React.MouseEvent) => {
    if (typeof window !== "undefined" && window.location.pathname === "/") {
      e.preventDefault();
      const el = document.getElementById("section-3d-model");
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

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
          } ${isVisible ? "nav-visible" : "nav-hidden"}`}
      >
        <div className="aesop-nav-top">
          <div className="flex h-full min-w-0 items-center lg:gap-2 xl:gap-4">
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
                <li><Link href="/#section-3d-model" onClick={handleShakersClick}>SHOP BY CATEGORY</Link></li>
                <li><Link href="/collections">Collections</Link></li>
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
            <div className="relative flex items-center justify-center">
              <button
                type="button"
                aria-label="Search"
                aria-expanded={searchOpen}
                aria-controls="navbar-search"
                onClick={() => setSearchOpen((prev) => !prev)}
                className="nav-icon-link flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 cursor-pointer text-zinc-900 hover:opacity-60 transition-opacity"
                title="Search"
              >
                <SearchIcon />
              </button>
            </div>

            {data?.user ? (
              <div className="flex items-center">
                <div className="group relative flex items-center justify-center">
                  <Link
                    href={data.user.role === "ADMIN" ? "/dashboard" : "/profile"}
                    className="nav-icon-link flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 text-zinc-900 hover:opacity-60 transition-opacity"
                    aria-label="Account"
                  >
                    <UserIcon />
                  </Link>

                  {/* Dropdown Menu on Hover (only on true hover devices so touch devices navigate in 1 tap) */}
                  <div className="hidden [@media(hover:hover)]:block absolute top-full right-0 pt-2 opacity-0 group-hover:opacity-100 invisible group-hover:visible transition-all duration-200 z-50">
                    <div className="bg-white border border-zinc-100 shadow-xl flex flex-col min-w-[160px] py-1">
                      <Link
                        href={data.user.role === "ADMIN" ? "/dashboard" : "/profile"}
                        className="text-xs font-medium uppercase tracking-[0.08em] text-zinc-900 px-4 py-2.5 hover:bg-zinc-50 transition-colors truncate block"
                      >
                        {data.user.name}
                      </Link>
                      <div className="h-px w-full bg-zinc-100 my-1" />
                      <button
                        onClick={() => {
                          authClient.signOut().then(() => window.location.reload());
                        }}
                        className="text-xs font-medium uppercase tracking-[0.08em] text-zinc-500 hover:text-zinc-900 px-4 py-2.5 text-left w-full hover:bg-zinc-50 transition-colors"
                      >
                        LOGOUT
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <Link
                href={loginHref}
                onClick={onLoginClick}
                className="nav-icon-link flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 text-zinc-900 hover:opacity-60 transition-opacity"
                aria-label="Account"
                title="Account"
              >
                <UserIcon />
              </Link>
            )}

            {/* Wishlist Icon */}
            <button
              type="button"
              onClick={openWishlist}
              className="nav-cart-badge flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 text-zinc-900 hover:opacity-60 transition-opacity relative cursor-pointer"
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
              className="nav-cart-badge flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 text-zinc-900 hover:opacity-60 transition-opacity relative cursor-pointer"
              aria-label="View Cart"
              title="View Cart"
            >
              <BagIcon />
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
                autoFocus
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
                  setSearchQuery("");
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

              {/* Row 2: SEARCH Row */}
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

              {/* Category Rows matching evrydae.com layout */}
              <div className="flex flex-col">
                {data?.user ? (
                  <div className="flex flex-col border-b border-zinc-100 bg-zinc-50/50">
                    <Link
                      href={data.user.role === "ADMIN" ? "/dashboard" : "/profile"}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-between h-[54px] px-2 text-[13px] font-medium uppercase tracking-[0.08em] text-zinc-900 hover:text-black transition-colors"
                    >
                      <span>HI, {data.user.name}</span>
                      <UserIcon />
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        authClient.signOut().then(() => window.location.reload());
                      }}
                      className="flex items-center justify-between h-[54px] px-2 border-t border-zinc-100 text-[13px] font-medium uppercase tracking-[0.08em] text-zinc-500 hover:text-zinc-900 transition-colors w-full text-left"
                    >
                      <span>LOGOUT</span>
                    </button>
                  </div>
                ) : (
                  <Link
                    href={loginHref}
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onLoginClick?.();
                    }}
                    className="flex items-center justify-between h-[54px] border-b border-zinc-100 text-[13px] font-medium uppercase tracking-[0.08em] text-zinc-900 hover:text-black transition-colors"
                  >
                    <span>MY ACCOUNT</span>
                    <UserIcon />
                  </Link>
                )}
                <Link
                  href="/#section-3d-model"
                  onClick={(e) => {
                    setMobileMenuOpen(false);
                    handleShakersClick(e);
                  }}
                  className="flex items-center justify-between h-[54px] border-b border-zinc-100 text-[13px] font-medium uppercase tracking-[0.08em] text-zinc-600 hover:text-zinc-900 transition-colors"
                >
                  <span>SHOP BY CATEGORY</span>
                  <svg className="w-3.5 h-3.5 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                  </svg>
                </Link>
                <Link
                  href="/collections"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between h-[54px] border-b border-zinc-100 text-[13px] font-medium uppercase tracking-[0.08em] text-zinc-600 hover:text-zinc-900 transition-colors"
                >
                  <span>COLLECTIONS</span>
                  <svg className="w-3.5 h-3.5 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                  </svg>
                </Link>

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
                  <span>MY BAG ({totalItems})</span>
                  <BagIcon />
                </button>
              </div>
            </div>

            {/* Footer Brand Note */}
            <div className="py-4 border-t border-zinc-100 mt-auto">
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
