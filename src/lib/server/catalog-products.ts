import { formatCompareAtPrice, formatINR, parsePriceNumber } from "@/lib/format-price";
import "server-only";
import { unstable_cache } from "next/cache";

import { getCollectionBySlug, type CatalogItem } from "@/components/collection/collectionData";
import { db } from "@/lib/db";
import { CATALOG_CACHE_TAG } from "@/lib/server/storefront-cache";
import { getFitnessProductDetails, gymKitDetails, gymTowelDetails } from "@/lib/fitness-product-details";
import { isGymBagSlug } from "@/lib/gym-bag-product";
import { getProductGallery } from "@/lib/product-gallery";
import { groupShakerProducts, isShakerCatalogSlug, SHAKER_PRICE, SHAKER_PRODUCT_SLUG } from "@/lib/shaker-product";

export const loadCatalogProducts = unstable_cache(async (): Promise<CatalogItem[]> => {
  const products = await db.product.findMany({
    include: {
      colors: true,
      category: { select: { slug: true } },
      media: { orderBy: { sortOrder: "asc" }, select: { url: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return groupShakerProducts(products.map((product): CatalogItem => {
    const details = getFitnessProductDetails(product.slug);
    let category = getCollectionBySlug(product.category.slug).categoryKey;
    if (isGymBagSlug(product.slug)) category = "duffle-bags";
    if (details === gymTowelDetails) category = "gym-towels";
    if (details === gymKitDetails) category = "bundles";
    if (isShakerCatalogSlug(product.slug)) category = "shakers";
    const isShaker = category === "shakers";
    const isNude = product.slug.includes("nude") || /nude|dune/i.test(product.name);
    const shakerGallery = ["/favior_pro_shaker_black.jpg", "/favior_pro_shaker_nude.jpg"];

    return {
      id: product.id,
      slug: product.slug,
      name: product.name,
      desc: product.description,
      price: formatINR(product.price),
      originalPrice: formatCompareAtPrice(details?.card.price ?? product.price, product.oldPrice) || undefined,
      numericPrice: parsePriceNumber(product.price),
      rating: product.rating,
      reviews: parseInt(product.reviewsCount, 10) || 0,
      img: product.mainImage,
      gallery: isShaker ? (isNude ? shakerGallery.reverse() : shakerGallery) : getProductGallery(product),
      category,
      inStock: product.quantity > 0,
      quantity: product.quantity,
      colorName: isShaker ? (isNude ? "Desert Nude" : "Stealth Black") : (product.colors[0]?.name || "Standard"),
      ...(details && { ...details.card, numericPrice: details.numericPrice }),
      swatches: isShaker
        ? (isNude ? ["#D2B48C", "#111111"] : ["#111111", "#D2B48C"])
        : product.colors.map((color) => color.bgHex || "#111111"),
    };
  })).map((product) => product.slug === SHAKER_PRODUCT_SLUG
    ? { ...product, numericPrice: Number(SHAKER_PRICE) }
    : product);
}, ["collection-products"], { tags: [CATALOG_CACHE_TAG], revalidate: 30 });
