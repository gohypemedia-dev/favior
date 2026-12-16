"use client";

import { Dialog } from "@base-ui/react/dialog";
import { ArrowUpRight, Search, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type RefObject } from "react";
import type { ProductSuggestions } from "@/lib/product-search";
import styles from "./NavbarSearch.module.css";

const suggestedQueries = ["Shakers", "Duffle bags", "Gym towels", "Gym kits"];

type SearchResponse = { query: string; data: ProductSuggestions | null };

const resultsHref = (query: string) => query ? `/collections?search=${encodeURIComponent(query)}` : "/collections";
const productHref = (slug: string) => `/products/${encodeURIComponent(slug)}`;

export default function NavbarSearch({ initialQuery, close, trigger, container }: {
  initialQuery: string;
  close: () => void;
  trigger: RefObject<HTMLButtonElement | null>;
  container: RefObject<HTMLElement | null>;
}) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState(initialQuery);
  const [response, setResponse] = useState<SearchResponse | null>(null);
  const query = draft.trim().slice(0, 200);
  const current = response?.query === query ? response : null;
  const products = current?.data?.products ?? [];
  const correctedProduct = current?.data?.correction ? products[0] : undefined;
  const showDiscovery = !query || (current !== null && !products.length);

  useEffect(() => {
    if (!query) return;

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const result = await fetch(`/api/products/suggestions?q=${encodeURIComponent(query)}`, { signal: controller.signal });
        if (!result.ok) throw new Error("Search request failed");
        const data: ProductSuggestions = await result.json();
        if (!controller.signal.aborted) setResponse({ query, data });
      } catch {
        if (!controller.signal.aborted) setResponse({ query, data: null });
      }
    }, 220);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  return (
    <Dialog.Root open modal={false} onOpenChange={(open) => { if (!open) close(); }}>
      <Dialog.Portal container={container}>
        <Dialog.Popup id="navbar-search" initialFocus={input} finalFocus={trigger} className={styles.panel}>
          <div className={styles.content}>
            <header className={styles.header}>
              <Dialog.Title className={styles.title}>Search Favior</Dialog.Title>
              <Dialog.Close className={styles.iconButton} aria-label="Close search"><X size={21} /></Dialog.Close>
            </header>

            <form role="search" className={styles.form} onSubmit={(event) => {
              event.preventDefault();
              close();
              router.push(resultsHref(query));
            }}>
              <Search size={19} aria-hidden="true" />
              <input ref={input} type="search" aria-label="Search products" value={draft} maxLength={200}
                placeholder="Try ‘black shaker’" onChange={(event) => setDraft(event.target.value)} />
              {draft && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setDraft("");
                    input.current?.focus();
                  }}
                  style={{
                    background: "none",
                    border: "none",
                    padding: "4px 8px",
                    fontSize: "12px",
                    fontWeight: 600,
                    color: "#71717a",
                    cursor: "pointer",
                  }}
                >
                  Clear
                </button>
              )}
              <button type="submit" className={styles.submit}>Search</button>
            </form>

            {query && (
              <section className={styles.section} aria-label="Product suggestions">
                <h2>Product matches</h2>
                <p role="status" className={correctedProduct ? "sr-only" : styles.status}>
                  {!current ? "Finding products…" : !current.data ? "Suggestions are unavailable. You can still open the results page." :
                    !current.data.products.length ? `No matches for “${query}”.` : current.data.partialMatch ? "Closest matches" :
                    `${current.data.products.length} suggested ${current.data.products.length === 1 ? "product" : "products"}`}
                </p>
                {correctedProduct && (
                  <p className={styles.correction}>
                    Did you mean?{" "}
                    <Link href={productHref(correctedProduct.slug)} onNavigate={close}>{correctedProduct.name}</Link>
                  </p>
                )}
                {products.length > 0 && (
                  <div className={styles.results}>
                    {products.map((product) => (
                      <Link key={product.id} className={styles.product} href={productHref(product.slug)} prefetch={false} onNavigate={close}>
                        <span className={styles.thumbnail}>
                          {product.image && <Image src={product.image} alt="" width={58} height={58} unoptimized />}
                        </span>
                        <span><strong>{product.name}</strong><small>{product.price}</small></span>
                        <ArrowUpRight size={16} aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                )}
                <Link href={resultsHref(query)} onNavigate={close} className={styles.allResults}>
                  View all results <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              </section>
            )}

            {showDiscovery && <>
            <section className={styles.section} aria-label="Suggested searches">
              <h2>Try a search</h2>
              <div className={styles.chips}>
                {suggestedQueries.map((suggestion) => (
                  <button key={suggestion} type="button" onClick={() => {
                    setDraft(suggestion);
                    input.current?.focus();
                  }}>{suggestion}</button>
                ))}
              </div>
            </section>

            <nav className={styles.section} aria-label="Explore Favior">
              <h2>Explore Favior</h2>
              <Link href="/collections" onNavigate={close} className={styles.discovery}>All collections <ArrowUpRight size={17} aria-hidden="true" /></Link>
              <Link href="/#bestsellers" onNavigate={close} className={styles.discovery}>Bestsellers <ArrowUpRight size={17} aria-hidden="true" /></Link>
            </nav>
            </>}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
