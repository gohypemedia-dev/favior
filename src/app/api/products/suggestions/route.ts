import { getStorefrontSearchFields, searchCatalog, type ProductSuggestions } from "@/lib/product-search";
import { loadCatalogProducts } from "@/lib/server/catalog-products";

export async function GET(request: Request) {
  const query = (new URL(request.url).searchParams.get("q") ?? "").slice(0, 200).trim();
  if (!query) return Response.json({ products: [] } satisfies ProductSuggestions);

  try {
    const catalog = await loadCatalogProducts();
    const { products, correction, partialMatch } = searchCatalog(catalog, query, getStorefrontSearchFields);
    return Response.json({
      products: products.map((product) => ({
        id: product.id,
        slug: product.slug || product.id,
        name: product.name,
        image: product.image || product.img || "",
        price: product.price,
      })),
      correction,
      partialMatch,
    } satisfies ProductSuggestions);
  } catch (error) {
    console.error("Unable to load product suggestions", error);
    return Response.json({ error: "Product suggestions are unavailable." }, { status: 503 });
  }
}
