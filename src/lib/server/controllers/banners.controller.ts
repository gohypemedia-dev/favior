import { unstable_cache } from "next/cache"
import { BANNERS_CACHE_TAG } from "@/lib/server/storefront-cache"
import { db } from "@/lib/db"
import { PRODUCT_HIGHLIGHT_IDS } from "@/lib/product-highlights"
import { GYM_BAG_DESCRIPTION, GYM_BAG_TITLE } from "@/lib/gym-bag-product"

const excludeProductHighlights = { id: { notIn: PRODUCT_HIGHLIGHT_IDS } }

export type HeroBannerItem = {
  id: string
  title: string
  category: string | null
  caption: string | null
  src: string
  mobileSrc: string | null
  images?: string[]
  alt: string
  cta: string | null
  linkUrl: string | null
  sortOrder: number
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export const BANNER_TYPES = [
  { value: "hero", label: "Hero Section (Homepage Slider)", description: "Main top banner on the homepage" },
  { value: "split_duffle", label: "Split Banner 1: Built for the Gym (Duffle Bag)", description: "Editorial split banner with duffle image on left & dark content on right" },
  { value: "split_shaker", label: "Split Banner 2: Never Miss a Rep (Shaker Bottle)", description: "Editorial split banner with light content on left & shaker image on right" },
  { value: "build_your_kit", label: "Build Your Kit Banner", description: "Banner for the custom kit creation section" },
  { value: "split_section", label: "Other Split Editorial Section", description: "Full-width featured product spotlight banner" },
  { value: "promotional", label: "Promotional Banner", description: "Special campaign, drop, or sale banner" },
] as const

export const DEFAULT_HERO_BANNERS = [
  {
    title: "PREMIUM FITNESS ESSENTIALS",
    category: "hero",
    caption: "Crafted for performance. Designed for you.",
    src: "/IMG_5576.PNG",
    mobileSrc: null,
    alt: "Favior Black Collection - Shaker, Gym Bag, Towel, and Deodorant",
    cta: "EXPLORE COLLECTION",
    linkUrl: "/all-products",
    sortOrder: 0,
    isActive: true,
  },
  {
    title: "PREMIUM FITNESS ESSENTIALS",
    category: "hero",
    caption: "Crafted for performance. Designed for you.",
    src: "/ChatGPT Image Aug 3, 2026, 03_43_32 PM.png",
    mobileSrc: null,
    alt: "Favior Beige Collection - Shaker, Gym Bag, Towel, and Deodorant",
    cta: "EXPLORE COLLECTION",
    linkUrl: "/all-products",
    sortOrder: 1,
    isActive: true,
  },
  {
    title: "Built for the gym. Crafted for travel",
    category: "split_duffle",
    caption: GYM_BAG_DESCRIPTION,
    src: "/favior_heritage_duffle_bag.jpg",
    mobileSrc: null,
    alt: GYM_BAG_TITLE,
    cta: "SHOP DUFFLE BAG",
    linkUrl: "/all-products",
    sortOrder: 2,
    isActive: true,
  },
  {
    title: "Never miss a rep. Never miss a sip",
    category: "split_shaker",
    caption:
      "Crafted from shatterproof, BPA-free smoke Tritan with an integrated cyclone turbine mixing wheel. The Favior Pro Series Shaker delivers instantaneous, silky-smooth blending with a 100% leak-proof snap lock.",
    src: "/favior_pro_shaker_black.jpg",
    mobileSrc: null,
    images: [],
    alt: "Favior Phantom Shaker Bottle",
    cta: "SHOP SHAKERS",
    linkUrl: "/shakers",
    sortOrder: 3,
    isActive: true,
  },
  {
    title: "Build Your Kit",
    category: "build_your_kit",
    caption: null,
    src: "/favior_combo_pack_banner.jpg",
    mobileSrc: null,
    images: [
      "/favior_heritage_duffle_bag.jpg",
      "/favior_pro_shaker_black.jpg",
      "/favior_luxury_towel.jpg",
    ],
    alt: "Build Your Kit - Duffle Bag, Shaker Bottle, and Towel",
    cta: "Buy Now",
    linkUrl: "/products/favior-complete-gym-kit",
    sortOrder: 4,
    isActive: true,
  },
]

export async function ensureDefaultBannersSeeded() {
  try {
    const banners = await db.heroBanner.findMany({
      where: excludeProductHighlights,
      select: { category: true },
      distinct: ["category"],
    })
    const categories = new Set(banners.map((banner) => banner.category))
    const missing = banners.length === 0
      ? DEFAULT_HERO_BANNERS
      : DEFAULT_HERO_BANNERS.filter((banner) => banner.category !== "hero" && !categories.has(banner.category))
    if (missing.length) {
      await db.heroBanner.createMany({ data: missing })
    }
  } catch (err) {
    console.error("Failed to seed default banners:", err)
  }
}

export async function listBanners(category?: string) {
  await ensureDefaultBannersSeeded()
  const where: any = { ...excludeProductHighlights }
  if (category && category !== "all") {
    if (category === "hero") {
      where.OR = [{ category: "hero" }, { category: null }]
    } else {
      where.category = category
    }
  } else {
    where.NOT = { category: "3d_shaker" }
  }
  return (db as any).heroBanner.findMany({
    where,
    orderBy: { sortOrder: "asc" },
  })
}

const loadPublicBanners = unstable_cache(async () => {
  const stored = await db.heroBanner.findMany({ where: excludeProductHighlights })
  const categories = new Set(stored.map((banner) => banner.category))
  const missing = stored.length === 0
    ? DEFAULT_HERO_BANNERS
    : DEFAULT_HERO_BANNERS.filter((banner) => banner.category !== "hero" && !categories.has(banner.category))
  return [
    ...stored.filter((banner) => banner.isActive && banner.category !== "3d_shaker"),
    ...missing.map((banner) => ({ ...banner, id: `default-${banner.sortOrder}` })),
  ].sort((first, second) => first.sortOrder - second.sortOrder)
}, ["public-home-banners"], { tags: [BANNERS_CACHE_TAG], revalidate: 60 })

export async function listActiveBanners(category?: string): Promise<Omit<HeroBannerItem, "createdAt" | "updatedAt">[]> {
  const banners = await loadPublicBanners().catch((error) => {
    console.error("Error loading public banners:", error)
    return DEFAULT_HERO_BANNERS.map((banner) => ({ ...banner, id: `default-${banner.sortOrder}` }))
  })
  if (!category || category === "all") return banners
  return banners.filter((banner) => banner.category === category || (category === "hero" && banner.category === null))
}

export async function createBanner(data: {
  title: string
  category?: string
  caption?: string | null
  src: string
  mobileSrc?: string | null
  images?: string[]
  alt: string
  cta?: string | null
  linkUrl?: string | null
  sortOrder?: number
  isActive?: boolean
}) {
  return (db as any).heroBanner.create({
    data: {
      title: data.title,
      category: data.category || "hero",
      caption: data.caption || null,
      src: data.src,
      mobileSrc: data.mobileSrc || null,
      images: data.images || [],
      alt: data.alt || data.title,
      cta: data.cta || "EXPLORE COLLECTION",
      linkUrl: data.linkUrl || "/all-products",
      sortOrder: data.sortOrder ?? 0,
      isActive: data.isActive ?? true,
    },
  })
}

export async function updateBanner(
  id: string,
  data: Partial<{
    title: string
    category: string | null
    caption: string | null
    src: string
    mobileSrc: string | null
    images: string[]
    alt: string
    cta: string | null
    linkUrl: string | null
    sortOrder: number
    isActive: boolean
  }>
) {
  return (db as any).heroBanner.update({
    where: { id, NOT: { id: { in: PRODUCT_HIGHLIGHT_IDS } } },
    data,
  })
}

export async function deleteBanner(id: string) {
  return (db as any).heroBanner.delete({
    where: { id, NOT: { id: { in: PRODUCT_HIGHLIGHT_IDS } } },
  })
}

export async function reorderBanners(bannerIds: string[]) {
  if (bannerIds.some((id) => PRODUCT_HIGHLIGHT_IDS.includes(id))) {
    throw new Error("Product highlights are managed in their own section.")
  }
  const updates = bannerIds.map((id, index) =>
    (db as any).heroBanner.update({
      where: { id },
      data: { sortOrder: index },
    })
  )
  return Promise.all(updates)
}
