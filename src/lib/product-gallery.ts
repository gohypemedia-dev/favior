import { GYM_KIT_SLUG, GYM_TOWEL_SLUG } from "./fitness-product-details";
import { isGymBagSlug } from "./gym-bag-product";

const galleryViews = ["three-quarter", "side", "overhead", "detail"];

export function getProductGallery(product: {
  slug?: string;
  mainImage?: string | null;
  media?: readonly { url: string }[];
}) {
  const primary = product.mainImage?.trim();
  const savedGallery = [...new Set([primary, ...(product.media ?? []).map(({ url }) => url.trim())]
    .filter((url): url is string => Boolean(url)))];
  if (savedGallery.length > 1) return savedGallery;

  const gallery = isGymBagSlug(product.slug) ? "bag"
    : product.slug === GYM_TOWEL_SLUG || product.slug === "the-brume" ? "towel"
    : product.slug === GYM_KIT_SLUG ? "kit"
    : undefined;

  return gallery ? [...savedGallery, ...galleryViews.map((view) => `/product-gallery/${gallery}/${view}.webp`)] : savedGallery;
}
