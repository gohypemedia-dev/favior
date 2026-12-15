import { revalidateTag } from "next/cache";

export const CATALOG_CACHE_TAG = "storefront-catalog";
export const BANNERS_CACHE_TAG = "storefront-banners";

export function invalidateStorefrontCatalog() {
  revalidateTag(CATALOG_CACHE_TAG, { expire: 0 });
}

export function invalidateStorefrontBanners() {
  revalidateTag(BANNERS_CACHE_TAG, { expire: 0 });
}
