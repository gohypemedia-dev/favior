"use client";

import { RETURN_EXCHANGE_WINDOW_DAYS } from "@/lib/order-returns";
import React, { useState, useMemo, useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, Truck, ShieldCheck, RefreshCcw, Award } from "lucide-react";
import { ProductCard, type Product } from "@/components/ProductCard";
import { CollectionHeader } from "./CollectionHeader";
import { CollectionToolbar } from "./CollectionToolbar";
import { QuickViewModal } from "./QuickViewModal";
import { useCart } from "@/context/CartContext";
import {
  getAvailableCollectionCategories,
  collectionsRegistry,
  type CatalogItem,
} from "./collectionData";
import type {
  CollectionDetail,
  CollectionCategoryKey,
  FilterState,
} from "@/types/collection";
import { cn } from "@/lib/utils";
import { searchCatalog } from "@/lib/product-search";
import styles from "./CollectionPage.module.css";

interface CollectionPageProps {
  initialCollection?: CollectionDetail;
  initialCategory?: CollectionCategoryKey;
  products: CatalogItem[];
}

const DEFAULT_FILTER_STATE: FilterState = {
  searchQuery: "",
  availability: "all",
  minPrice: 0,
  maxPrice: 10000,
  selectedColor: undefined,
  sortBy: "featured",
};

export function CollectionPage({
  initialCollection,
  initialCategory = "all",
  products,
}: CollectionPageProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { addToCart } = useCart();

  const activeCategory = initialCategory;
  const categoryTabs = getAvailableCollectionCategories(products);
  const [filterState, setFilterState] =
    useState<FilterState>(() => ({
      ...DEFAULT_FILTER_STATE,
      searchQuery: searchParams?.get("search") || "",
    }));

  useEffect(() => {
    const q = searchParams?.get("search") || "";
    setFilterState((prev) =>
      prev.searchQuery === q ? prev : { ...prev, searchQuery: q }
    );
  }, [searchParams]);
  const [gridCols, setGridCols] = useState<2 | 3 | 4>(4);
  const [literalQuery, setLiteralQuery] = useState<string | null>(null);

  // Quick View Modal
  const [quickViewProduct, setQuickViewProduct] = useState<CatalogItem | null>(
    null
  );
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);

  // Toast Notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const currentCollection = useMemo(() => {
    if (activeCategory === "all") {
      return initialCollection || collectionsRegistry.all;
    }
    return collectionsRegistry[activeCategory] || collectionsRegistry.all;
  }, [activeCategory, initialCollection]);

  const handleCategoryChange = (key: CollectionCategoryKey) => {
    if (key === "all") {
      router.push("/collections");
    } else {
      router.push(`/collections/${key}`);
    }
  };

  const handleFilterUpdate = (updates: Partial<FilterState>) => {
    if (updates.searchQuery !== undefined) setLiteralQuery(null);
    setFilterState((prev) => ({ ...prev, ...updates }));
  };

  const submitSearch = (value: string) => {
    const search = value.trim();
    handleFilterUpdate({ searchQuery: search });
    if (search === (searchParams.get("search") ?? "")) return;

    const params = new URLSearchParams(searchParams.toString());
    if (search) params.set("search", search);
    else params.delete("search");
    const query = params.toString();
    window.history.pushState(null, "", query ? `${pathname}?${query}` : pathname);
  };

  const handleResetFilters = () => {
    setLiteralQuery(null);
    setFilterState(DEFAULT_FILTER_STATE);
    if (searchParams.has("search")) {
      const params = new URLSearchParams(searchParams.toString());
      params.delete("search");
      const query = params.toString();
      window.history.replaceState(null, "", query ? `${pathname}?${query}` : pathname);
    }
  };

  const { products: filteredAndSortedProducts, correction, partialMatch, recommendations } = useMemo(() => {
    let result = products.slice();

    // 1. Category Filter
    if (activeCategory !== "all") {
      result = result.filter((item) => item.category === activeCategory);
    }

    // Availability filter
    if (filterState.availability !== "all") {
      const inStock = filterState.availability === "in-stock";
      result = result.filter((item) => item.inStock === inStock);
    }

    // 4. Max Price Filter
    if (filterState.maxPrice < 10000) {
      result = result.filter((item) => item.numericPrice <= filterState.maxPrice);
    }

    // 5. Selected Color
    if (filterState.selectedColor) {
      result = result.filter(
        (item) =>
          item.colorName &&
          item.colorName.toLowerCase().includes(filterState.selectedColor!.toLowerCase())
      );
    }

    const search = searchCatalog(result, filterState.searchQuery, (item) => ({
      names: [item.name, item.slug, item.category],
      details: [item.desc, item.badge],
    }), literalQuery === filterState.searchQuery);
    const recommendProducts = filterState.searchQuery.trim() && !search.products.length;
    result = recommendProducts ? result : search.products;

    if (filterState.sortBy === "price-asc") {
      result.sort((a, b) => a.numericPrice - b.numericPrice);
    } else if (filterState.sortBy === "price-desc") {
      result.sort((a, b) => b.numericPrice - a.numericPrice);
    } else if (filterState.sortBy === "rating") {
      result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (filterState.sortBy === "name-asc") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    return {
      ...search,
      products: recommendProducts ? [] : result,
      recommendations: recommendProducts ? result.slice(0, 4) : [],
    };
  }, [activeCategory, filterState, literalQuery, products]);
  const displayedProducts = filteredAndSortedProducts.length ? filteredAndSortedProducts : recommendations;

  const handleAddToCart = (product: Product) => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      originalPrice: product.originalPrice,
      image: product.image || product.img || "",
      slug: product.id,
    });
  };

  const handleWishlistToggle = (product: Product, isWishlisted: boolean) => {
    setToastMessage(
      isWishlisted
        ? `Added "${product.name}" to wishlist.`
        : `Removed "${product.name}" from wishlist.`
    );
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleQuickView = (product: Product) => {
    const found = products.find((p) => p.id === product.id) || (product as CatalogItem);
    setQuickViewProduct(found);
    setIsQuickViewOpen(true);
  };

  return (
    <main className="w-full bg-white text-black min-h-screen flex flex-col font-sans">
      {/* Toast banner */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-[10001] bg-black text-white px-5 py-3 text-[12px] font-medium uppercase tracking-wider shadow-2xl border border-white/20 animate-fade-in">
          {toastMessage}
        </div>
      )}

      {/* Collection Header Banner */}
      <CollectionHeader
        collection={currentCollection}
        activeCategory={activeCategory}
        onSelectCategory={handleCategoryChange}
        totalProductsCount={products.length}
      />

      {/* Floating Filter, Search & Category Switcher Toolbar */}
      <CollectionToolbar
        categories={categoryTabs}
        totalCount={products.length}
        filteredCount={filteredAndSortedProducts.length}
        activeCategory={activeCategory}
        onSelectCategory={handleCategoryChange}
        filterState={filterState}
        onFilterChange={handleFilterUpdate}
        onResetFilters={handleResetFilters}
        gridCols={gridCols}
        onGridColsChange={setGridCols}
      />

      {/* Main Grid Container matching Reference Image */}
      <div
        style={{
          flex: 1,
          maxWidth: "1400px",
          marginLeft: "auto",
          marginRight: "auto",
          paddingLeft: "24px",
          paddingRight: "24px",
          paddingTop: "24px",
          paddingBottom: "64px",
          width: "100%",
          boxSizing: "border-box",
        }}
      >
        {correction && (
          <div className="mb-5 space-y-1 text-sm" aria-live="polite">
            {correction.automatic ? (
              <>
                <p>Showing results for <strong>{correction.query}</strong></p>
                <button type="button" className="cursor-pointer underline underline-offset-4" onClick={() => setLiteralQuery(filterState.searchQuery)}>
                  Search instead for {filterState.searchQuery.trim()}
                </button>
              </>
            ) : (
              <p>
                Did you mean{" "}
                <button type="button" className="cursor-pointer font-semibold underline underline-offset-4" onClick={() => submitSearch(correction.query)}>
                  {correction.query}
                </button>?
              </p>
            )}
          </div>
        )}
        {partialMatch && (
          <p className="mb-5 text-sm" aria-live="polite">Showing products that match part of your search.</p>
        )}
        {recommendations.length > 0 && (
          <div className="mb-5 text-sm" aria-live="polite">
            <h3 className="font-semibold">Explore other products</h3>
            <p>No matches for “{filterState.searchQuery.trim()}”.</p>
          </div>
        )}
        {displayedProducts.length === 0 ? (
          <section className={styles.emptyState} aria-labelledby="empty-products-title">
            <span className={styles.emptyIcon} aria-hidden="true"><Search size={22} /></span>
            <h3 id="empty-products-title">No products found</h3>
            <p>
              {filterState.searchQuery.trim()
                ? "Try another search term or reset your filters to browse products."
                : "Reset your filters to see more products."}
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className={styles.resetButton}
            >
              Reset Filters
            </button>
          </section>
        ) : (
          <div
            className={cn(
              "grid gap-5 sm:gap-6 lg:gap-8",
              "grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
            )}
          >
            {displayedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={handleAddToCart}
                onWishlistToggle={handleWishlistToggle}
                onQuickView={handleQuickView}
              />
            ))}
          </div>
        )}
      </div>      {/* Atelier Craftsmanship & Trust Banner */}
      <section
        style={{
          width: "100%",
          backgroundColor: "#ffffff",
          borderTop: "1px solid #e5e5e5",
          borderBottom: "1px solid #e5e5e5",
          paddingTop: "32px",
          paddingBottom: "32px",
          marginTop: "40px",
          marginBottom: "32px",
          color: "#111111",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            maxWidth: "1400px",
            margin: "0 auto",
            paddingLeft: "20px",
            paddingRight: "20px",
            boxSizing: "border-box",
            width: "100%",
          }}
        >
          <div
            className="grid grid-cols-2 lg:grid-cols-4"
            style={{
              gap: "16px",
              alignItems: "flex-start",
              width: "100%",
              boxSizing: "border-box",
            }}
          >
            {/* Item 1: Fast Delivery */}
            <div style={{ display: "flex", alignItems: "flex-start", gap: "10px" }}>
              <div
                style={{
                  width: "28px",
                  height: "28px",
                  flexShrink: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "9999px",
                  backgroundColor: "#000000",
                  color: "#ffffff",
                }}
              >
                <Truck style={{ width: "14px", height: "14px" }} />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                <h4
                  style={{
                    fontSize: "10.5px",
                    fontWeight: 800,
                    textTransform: "uppercase",
                    letterSpacing: "0.12em",
                    color: "#111111",
                    lineHeight: "1.2",
                    margin: 0,
                  }}
                >
                  Fast Delivery
                </h4>
                <p
                  style={{
                    fontSize: "8.5px",
                    color: "#767676",
                    lineHeight: "1.4",
                    letterSpacing: "0.04em",
                    textTransform: "uppercase",
                    margin: 0,
                  }}
                >
                  Free domestic shipping on orders of ₹1,999 or more.
                </p>
              </div>
            </div>

            {/* Returns */}
            <div style={{ display: "flex", alignItems: "flex-start", gap: "10px" }}>
              <div
                style={{
                  width: "28px",
                  height: "28px",
                  flexShrink: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "9999px",
                  backgroundColor: "#000000",
                  color: "#ffffff",
                }}
              >
                <RefreshCcw style={{ width: "14px", height: "14px" }} />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                <h4
                  style={{
                    fontSize: "10.5px",
                    fontWeight: 800,
                    textTransform: "uppercase",
                    letterSpacing: "0.12em",
                    color: "#111111",
                    lineHeight: "1.2",
                    margin: 0,
                  }}
                >
                  {RETURN_EXCHANGE_WINDOW_DAYS}-Day Returns &amp; Exchanges
                </h4>
                <p
                  style={{
                    fontSize: "8.5px",
                    color: "#767676",
                    lineHeight: "1.4",
                    letterSpacing: "0.04em",
                    textTransform: "uppercase",
                    margin: 0,
                  }}
                >
                  Subject to product eligibility.
                </p>
              </div>
            </div>

            {/* Item 3: Genuine Materials */}
            <div style={{ display: "flex", alignItems: "flex-start", gap: "10px" }}>
              <div
                style={{
                  width: "28px",
                  height: "28px",
                  flexShrink: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "9999px",
                  backgroundColor: "#000000",
                  color: "#ffffff",
                }}
              >
                <ShieldCheck style={{ width: "14px", height: "14px" }} />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                <h4
                  style={{
                    fontSize: "10.5px",
                    fontWeight: 800,
                    textTransform: "uppercase",
                    letterSpacing: "0.12em",
                    color: "#111111",
                    lineHeight: "1.2",
                    margin: 0,
                  }}
                >
                  Genuine Materials
                </h4>
                <p
                  style={{
                    fontSize: "8.5px",
                    color: "#767676",
                    lineHeight: "1.4",
                    letterSpacing: "0.04em",
                    textTransform: "uppercase",
                    margin: 0,
                  }}
                >
                  Surgical 18/8 steel & heavy stitching.
                </p>
              </div>
            </div>

            {/* Item 4: Lifetime Build Guarantee */}
            <div style={{ display: "flex", alignItems: "flex-start", gap: "10px" }}>
              <div
                style={{
                  width: "28px",
                  height: "28px",
                  flexShrink: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "9999px",
                  backgroundColor: "#000000",
                  color: "#ffffff",
                }}
              >
                <Award style={{ width: "14px", height: "14px" }} />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                <h4
                  style={{
                    fontSize: "10.5px",
                    fontWeight: 800,
                    textTransform: "uppercase",
                    letterSpacing: "0.12em",
                    color: "#111111",
                    lineHeight: "1.2",
                    margin: 0,
                  }}
                >
                  Build Guarantee
                </h4>
                <p
                  style={{
                    fontSize: "8.5px",
                    color: "#767676",
                    lineHeight: "1.4",
                    letterSpacing: "0.04em",
                    textTransform: "uppercase",
                    margin: 0,
                  }}
                >
                  Built to withstand heavy training.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick View Modal Dialog */}
      <QuickViewModal
        product={quickViewProduct}
        isOpen={isQuickViewOpen}
        onClose={() => setIsQuickViewOpen(false)}
        onAddToCart={handleAddToCart}
      />
    </main>
  );
}

export default CollectionPage;
