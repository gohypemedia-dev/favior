import "server-only";

import { getCollectionBySlug, type CatalogItem } from "@/components/collection/collectionData";
import { db } from "@/lib/db";
import { getFitnessProductDetails } from "@/lib/fitness-product-details";
import { groupShakerProducts, SHAKER_PRICE, SHAKER_PRODUCT_SLUG } from "@/lib/shaker-product";

export async function loadCatalogProducts(): Promise<CatalogItem[]> {
  const products = await db.product.findMany({
    include: { colors: true, category: { select: { slug: true } } },
    orderBy: { createdAt: "desc" },
  });

  return groupShakerProducts(products.map((product): CatalogItem => {
    const details = getFitnessProductDetails(product.slug);
    const category = getCollectionBySlug(product.category.slug).categoryKey;
    const isShaker = category === "shakers";
    const isNude = product.slug.includes("nude") || /nude|dune/i.test(product.name);
    const shakerGallery = ["/favior_pro_shaker_black.jpg", "/favior_pro_shaker_nude.jpg"];

    return {
      id: product.id,
      slug: product.slug,
      name: product.name,
      desc: product.description,
      price: `RS. ${product.price}`,
      originalPrice: product.oldPrice ? `RS. ${product.oldPrice}` : undefined,
      numericPrice: parseFloat(product.price.replace(/[^0-9.]/g, "")),
      rating: product.rating,
      reviews: parseInt(product.reviewsCount, 10) || 0,
      img: product.mainImage,
      gallery: isShaker ? (isNude ? shakerGallery.reverse() : shakerGallery) : [product.mainImage],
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
}
