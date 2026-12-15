import { formatINR } from "@/lib/format-price";
import type { ThreeDShakerData, ThreeDShakerVariant } from "@/lib/server/controllers/three-d-shaker.controller";
import type { Product } from "@/components/ProductCard";

export const SHAKER_PRODUCT_SLUG = "favior-pro-shaker";
export const SHAKER_SIZES = ["300ml", "750ml"] as const;
export const SHAKER_PRICE = "499";
export const SHAKER_TITLE = "FAVIOR Premium Gym Shaker";
export const SHAKER_DESCRIPTION =
  "Mix a protein shake or bring water to training in a 300 mL or 750 mL shaker.";
export const SHAKER_DETAILS =
  "Choose the 300 mL size for a smaller serving or the 750 mL size when you want more room for your drink. Add your liquid and powder, close the shaker and shake before drinking.";
export const SHAKER_FEATURES = [
  "Available in 300 mL and 750 mL",
  "Use for protein powder, other drink mixes or plain water",
];

export function getShakerVariantSlug(size: string) {
  return `${SHAKER_PRODUCT_SLUG}-${size.trim().toLowerCase().replace(/\s+/g, "")}`;
}

export function isShakerCatalogSlug(slug?: string) {
  return slug === SHAKER_PRODUCT_SLUG ||
    slug?.startsWith(SHAKER_PRODUCT_SLUG + "-") === true ||
    slug?.startsWith("favior-pro-series-shaker-") === true ||
    slug === "favior-pro-steel-shaker-black";
}

export function groupShakerProducts<T extends Product>(products: T[]): T[] {
  const variants = SHAKER_SIZES
    .map((size) => products.find((product) => product.slug === getShakerVariantSlug(size)))
    .filter((product): product is T => product !== undefined);
  const representative = variants.find((product) =>
    product.inStock !== false && (product.quantity ?? 1) > 0
  ) ?? variants[0];
  let inserted = false;

  return products.flatMap((product) => {
    if (!isShakerCatalogSlug(product.slug)) return [product];
    if (!representative || inserted) return [];
    inserted = true;
    return [{
      ...representative,
      slug: SHAKER_PRODUCT_SLUG,
      name: SHAKER_TITLE,
      desc: SHAKER_DESCRIPTION,
      price: formatShakerPrice(SHAKER_PRICE),
      originalPrice: undefined,
      href: `/products/${SHAKER_PRODUCT_SLUG}`,
      gallery: representative.img ? [representative.img] : representative.gallery,
    }];
  });
}

export function getShakerProductHref(size: string) {
  return `/products/${SHAKER_PRODUCT_SLUG}?size=${encodeURIComponent(size)}`;
}

export function isShakerVariantSlug(slug: unknown): slug is string {
  return typeof slug === "string" && slug.startsWith(SHAKER_PRODUCT_SLUG + "-");
}

export function formatShakerPrice(price: string) {
  return formatINR(price) || formatINR(SHAKER_PRICE);
}

export function getShakerCartItem(data: ThreeDShakerData, variant: ThreeDShakerVariant) {
  const variantSlug = getShakerVariantSlug(variant.name);
  return {
    id: variantSlug,
    productId: variantSlug,
    slug: variantSlug,
    name: SHAKER_TITLE,
    price: formatShakerPrice(variant.price),
    image: data.fallbackImage,
    color: "Matte Black",
    size: variant.name,
  };
}
