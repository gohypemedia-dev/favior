import { getFitnessProductDetails, getStorefrontProductName } from "@/lib/fitness-product-details";
import { formatINR } from "@/lib/format-price";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/server/dal/auth";
import { db } from "@/lib/db";
import { formatShakerPrice, isShakerCatalogSlug, SHAKER_PRICE } from "@/lib/shaker-product";
import {
  getWishlist,
  addToWishlist as addDbWishlist,
  removeFromWishlist as removeDbWishlist,
} from "@/lib/server/controllers/wishlist.controller";

async function resolveDbProductId(idOrSlug: string): Promise<string | null> {
  if (!idOrSlug) return null;
  const direct = await db.product.findFirst({
    where: {
      OR: [{ id: idOrSlug }, { slug: idOrSlug }],
    },
    select: { id: true },
  });
  if (direct) return direct.id;

  const lower = idOrSlug.toLowerCase();
  if (lower.includes("300ml")) {
    const p = await db.product.findUnique({ where: { slug: "favior-pro-shaker-300ml" }, select: { id: true } });
    if (p) return p.id;
  } else if (lower.includes("750ml")) {
    const p = await db.product.findUnique({ where: { slug: "favior-pro-shaker-750ml" }, select: { id: true } });
    if (p) return p.id;
  } else if (lower.includes("shaker") || lower.includes("phantom") || lower.includes("dune")) {
    const p = await db.product.findUnique({ where: { slug: "favior-pro-series-shaker-stealth-black" }, select: { id: true } });
    if (p) return p.id;
  } else if (lower.includes("duffle") || lower.includes("heritage")) {
    const p = await db.product.findUnique({ where: { slug: "favior-heritage-gym-duffle-bag-35l" }, select: { id: true } });
    if (p) return p.id;
  } else if (lower.includes("towel")) {
    const p = await db.product.findUnique({ where: { slug: "favior-luxury-gym-towel" }, select: { id: true } });
    if (p) return p.id;
  } else if (lower.includes("complete") || lower.includes("kit")) {
    const p = await db.product.findUnique({ where: { slug: "favior-complete-gym-kit" }, select: { id: true } });
    if (p) return p.id;
  }
  return null;
}

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ authenticated: false, items: [] });
    }
    const records = await getWishlist(user.id);
    const items = records.map((r) => ({
      id: r.product.id,
      productId: r.product.id,
      name: getStorefrontProductName(r.product.name, r.product.slug),
      price: isShakerCatalogSlug(r.product.slug) ? formatShakerPrice(SHAKER_PRICE) : formatINR(r.product.price),
      originalPrice: !isShakerCatalogSlug(r.product.slug) && r.product.oldPrice ? formatINR(r.product.oldPrice) : undefined,
      image: r.product.mainImage || "",
      slug: r.product.slug,
      ...getFitnessProductDetails(r.product.slug)?.card,
    }));
    return NextResponse.json({ authenticated: true, items });
  } catch (error) {
    console.error("GET /api/wishlist error:", error);
    return NextResponse.json({ authenticated: false, items: [] }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ synced: false });
    }
    const body = await req.json();
    const resolvedId = await resolveDbProductId(body.productId || body.slug || body.id);
    if (!resolvedId) {
      return NextResponse.json({ synced: false, error: "Product not found" }, { status: 404 });
    }
    await addDbWishlist(user.id, resolvedId);
    return NextResponse.json({ synced: true, productId: resolvedId });
  } catch (error) {
    console.error("POST /api/wishlist error:", error);
    return NextResponse.json({ synced: false }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ synced: false });
    }
    const { searchParams } = new URL(req.url);
    const rawId = searchParams.get("productId") || "";
    const resolvedId = await resolveDbProductId(rawId);
    if (!resolvedId) {
      return NextResponse.json({ synced: false });
    }
    await removeDbWishlist(user.id, resolvedId);
    return NextResponse.json({ synced: true, productId: resolvedId });
  } catch (error) {
    console.error("DELETE /api/wishlist error:", error);
    return NextResponse.json({ synced: false }, { status: 500 });
  }
}
