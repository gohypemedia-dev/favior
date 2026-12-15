import { db } from "@/lib/db";
import { unstable_cache } from "next/cache";
import { searchCatalog } from "@/lib/product-search";
import { CATALOG_CACHE_TAG } from "@/lib/server/storefront-cache";

// ─── Queries ─────────────────────────────────────────────────────────────────

export async function getAllProducts() {
  return db.product.findMany({
    include: {
      colors: true,
      features: true,
      specs: true,
      media: { orderBy: { sortOrder: "asc" } },
      category: { select: { id: true, title: true, slug: true } },
      dealOfTheDay: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

/** Products explicitly chosen in the dashboard to appear in the home carousel. */
export async function getBestSellerProducts() {
  return db.product.findMany({
    where: { showInBestSellers: true },
    include: {
      colors: true,
      features: true,
      specs: true,
      media: { orderBy: { sortOrder: "asc" } },
      category: { select: { id: true, title: true, slug: true } },
      dealOfTheDay: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getProductById(id: string) {
  return db.product.findUnique({
    where: { id },
    include: {
      colors: true,
      features: true,
      specs: true,
      media: { orderBy: { sortOrder: "asc" } },
      category: { select: { id: true, title: true, slug: true } },
      dealOfTheDay: true,
    },
  });
}

export async function getProductBySlug(slug: string) {
  return db.product.findUnique({
    where: { slug },
    include: {
      colors: true,
      features: true,
      specs: true,
      media: { orderBy: { sortOrder: "asc" } },
      category: { select: { id: true, title: true, slug: true } },
      dealOfTheDay: true,
    },
  });
}

export async function getProductsByCategory(categorySlug: string) {
  return db.product.findMany({
    where: { category: { slug: categorySlug } },
    include: {
      colors: true,
      features: true,
      specs: true,
      media: { orderBy: { sortOrder: "asc" } },
      category: { select: { id: true, title: true, slug: true } },
      dealOfTheDay: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

const loadSearchCandidates = unstable_cache(
  () => db.product.findMany({
    select: { id: true, name: true, slug: true, description: true, category: { select: { title: true, slug: true } } },
    orderBy: { createdAt: "desc" },
  }),
  ["product-search-candidates"],
  { tags: [CATALOG_CACHE_TAG], revalidate: 30 },
);

export async function searchProducts(query: string) {
  const searchTerm = query.trim();
  if (!searchTerm) return [];

  const candidates = await loadSearchCandidates();
  const { products: matches } = searchCatalog(candidates, searchTerm, (product) => ({
    names: [product.name, product.slug, product.category.title, product.category.slug],
    details: [product.description],
  }));
  if (!matches.length) return [];

  const products = await db.product.findMany({
    where: { id: { in: matches.map(({ id }) => id) } },
    include: {
      colors: true,
      features: true,
      specs: true,
      media: { orderBy: { sortOrder: "asc" } },
      category: { select: { id: true, title: true, slug: true } },
      dealOfTheDay: true,
    },
  });
  const productsById = new Map(products.map((product) => [product.id, product]));
  return matches.flatMap(({ id }) => productsById.get(id) ?? []);
}

export async function getRelatedProducts(categoryId: string, excludeProductId: string, limit = 4) {
  return db.product.findMany({
    where: {
      categoryId,
      id: { not: excludeProductId },
    },
    include: {
      colors: true,
      features: true,
      specs: true,
      media: { orderBy: { sortOrder: "asc" } },
      category: { select: { id: true, title: true, slug: true } },
      dealOfTheDay: true,
    },
    take: limit,
  });
}

// ─── Mutations ───────────────────────────────────────────────────────────────

export type CreateProductInput = {
  name: string;
  slug: string;
  categoryId: string;
  price: string;
  oldPrice?: string | null;
  discount?: string | null;
  subtitle?: string | null;
  verifiedBadge?: string | null;
  socialProofText?: string | null;
  detailsBody?: string | null;
  sizes?: string[];
  careNotes?: string[];
  shippingNotes?: string[];
  rating?: number;
  reviewsCount?: string;
  description: string;
  mainImage: string;
  shippingNotice: string;
  quantity?: number;
  showInBestSellers?: boolean;
  colors?: { name: string; bgHex: string }[];
  features?: string[];
  specs?: { label: string; value: string }[];
  media?: { key: string; url: string; mimeType: string; sortOrder: number }[];
};

export type UpdateProductInput = Partial<CreateProductInput> & {
  name?: string;
  categoryId?: string;
  price?: string;
  oldPrice?: string | null;
  discount?: string | null;
  subtitle?: string | null;
  verifiedBadge?: string | null;
  socialProofText?: string | null;
  detailsBody?: string | null;
  sizes?: string[];
  careNotes?: string[];
  shippingNotes?: string[];
  rating?: number;
  reviewsCount?: string;
  description?: string;
  mainImage?: string;
  shippingNotice?: string;
  quantity?: number;
  showInBestSellers?: boolean;
  /** New files to append. Existing product media is never replaced during an edit. */
  newMedia?: { key: string; url: string; mimeType: string; sortOrder: number }[];
  mediaOrder?: { id: string; sortOrder: number }[];
  /** Existing product media records to remove. */
  removeMediaIds?: string[];
};

export async function createProduct(data: CreateProductInput) {
  const { colors, features, specs, media, ...productData } = data;

  return db.product.create({
    data: {
      ...productData,
      colors: colors ? { create: colors } : undefined,
      features: features
        ? { create: features.map((f) => ({ featureText: f })) }
        : undefined,
      specs: specs ? { create: specs } : undefined,
      media: media?.length ? { create: media } : undefined,
    },
    include: {
      colors: true,
      features: true,
      specs: true,
      media: { orderBy: { sortOrder: "asc" } },
      category: { select: { id: true, title: true, slug: true } },
      dealOfTheDay: true,
    },
  });
}

export async function updateProduct(
  id: string,
  data: UpdateProductInput
) {
  // `media` is create-only; edits use newMedia / mediaOrder / removeMediaIds instead.
  const { categoryId, newMedia, mediaOrder, removeMediaIds, features, colors, specs, media: _media, ...productData } = data;

  const mediaChanges =
    newMedia?.length || mediaOrder?.length || removeMediaIds?.length
      ? {
          // Nested `create` appends new rows. Reordering and deletion target only this product's relation.
          create: newMedia?.length ? newMedia : undefined,
          update: mediaOrder?.length
            ? mediaOrder.map(({ id: mediaId, sortOrder }) => ({
                where: { id: mediaId },
                data: { sortOrder },
              }))
            : undefined,
          deleteMany: removeMediaIds?.length
            ? { id: { in: removeMediaIds } }
            : undefined,
        }
      : undefined;

  return db.product.update({
    where: { id },
    data: {
      ...productData,
      category: categoryId ? { connect: { id: categoryId } } : undefined,
      media: mediaChanges,
      features: features !== undefined ? {
        deleteMany: {},
        create: features.map(f => ({ featureText: f }))
      } : undefined,
      colors: colors !== undefined ? { deleteMany: {}, create: colors } : undefined,
      specs: specs !== undefined ? { deleteMany: {}, create: specs } : undefined,
    },
    include: {
      colors: true,
      features: true,
      specs: true,
      media: { orderBy: { sortOrder: "asc" } },
      category: { select: { id: true, title: true, slug: true } },
      dealOfTheDay: true,
    },
  });
}

export async function deleteProduct(id: string) {
  return db.product.delete({
    where: { id },
  });
}

export async function decrementProductStock(productId: string, quantityToDecrement: number) {
  const product = await db.product.findUnique({
    where: { id: productId },
    select: { quantity: true },
  });
  if (!product) throw new Error("Product not found");
  if (product.quantity < quantityToDecrement) throw new Error("Insufficient stock");

  return db.product.update({
    where: { id: productId },
    data: { quantity: { decrement: quantityToDecrement } },
  });
}
