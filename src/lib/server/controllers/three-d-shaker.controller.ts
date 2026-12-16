import { db } from "@/lib/db"
import { getProductGallery } from "@/lib/product-gallery"
import { getShakerVariantSlug, SHAKER_DESCRIPTION, SHAKER_FEATURES, SHAKER_SIZES, SHAKER_TITLE } from "@/lib/shaker-product"

export type ThreeDShakerVariant = {
  name: string
  price: string
  desc?: string
  stock?: number
  image?: string
  gallery?: string[]
  productId?: string
}

export type ThreeDShakerData = {
  id: string
  title: string
  subtitle: string
  description: string
  modelSrc: string
  fallbackImage: string
  features: string[]
  variants: ThreeDShakerVariant[]
  topMarquee: string
  bottomMarquee: string
  isActive: boolean
}

export const DEFAULT_3D_SHAKER_DATA: ThreeDShakerData = {
  id: "3d-shaker-banner",
  title: SHAKER_TITLE,
  subtitle: "Pro Series",
  description: SHAKER_DESCRIPTION,
  modelSrc: "/3d model/favior.glb",
  fallbackImage: "/favior_pro_shaker_black.jpg",
  features: SHAKER_FEATURES,
  variants: [
    { name: "300ml", price: "599", desc: "Pro Series • 300ml" },
    { name: "750ml", price: "1,499", desc: "Pro Series • 750ml" },
  ],
  topMarquee: "MIX PROTEIN SHAKES OR CARRY WATER ? TWO CAPACITY OPTIONS ?",
  bottomMarquee: "300 mL / 750 mL ?",
  isActive: true,
}

function parseBannerRecord(record: any): ThreeDShakerData {
  let extra: any = {}
  if (record.linkUrl) {
    try {
      extra = JSON.parse(record.linkUrl)
    } catch {
      extra = {}
    }
  }

  return {
    id: record.id,
    title: record.title || DEFAULT_3D_SHAKER_DATA.title,
    subtitle: extra.subtitle || record.cta || DEFAULT_3D_SHAKER_DATA.subtitle,
    description: record.caption || DEFAULT_3D_SHAKER_DATA.description,
    modelSrc: record.src || DEFAULT_3D_SHAKER_DATA.modelSrc,
    fallbackImage: record.mobileSrc || DEFAULT_3D_SHAKER_DATA.fallbackImage,
    features: Array.isArray(extra.features) && extra.features.length > 0
      ? extra.features
      : DEFAULT_3D_SHAKER_DATA.features,
    variants: Array.isArray(extra.variants) && extra.variants.length > 0
      ? extra.variants
      : DEFAULT_3D_SHAKER_DATA.variants,
    topMarquee: extra.topMarquee || DEFAULT_3D_SHAKER_DATA.topMarquee,
    bottomMarquee: extra.bottomMarquee || DEFAULT_3D_SHAKER_DATA.bottomMarquee,
    isActive: record.isActive !== undefined ? record.isActive : true,
  }
}

async function attachVariantStocks(data: ThreeDShakerData): Promise<ThreeDShakerData> {
  try {
    const slugs = SHAKER_SIZES.map(getShakerVariantSlug)
    const products = await db.product.findMany({
      where: { slug: { in: slugs } },
      select: {
        id: true, slug: true, quantity: true, price: true, mainImage: true,
        media: { orderBy: { sortOrder: "asc" }, select: { url: true } },
      },
    })
    return {
      ...data,
      variants: SHAKER_SIZES.map((name, index) => {
        const slug = getShakerVariantSlug(name)
        const variant = data.variants.find((option) => getShakerVariantSlug(option.name) === slug)
          ?? DEFAULT_3D_SHAKER_DATA.variants[index]
        const product = products.find((item) => item.slug === slug)
        return {
          ...variant,
          name,
          price: product?.price ?? variant.price,
          stock: product?.quantity ?? 0,
          image: product?.mainImage,
          gallery: product ? getProductGallery(product) : undefined,
          productId: product?.id,
        }
      }),
    }
  } catch (err) {
    console.error("Failed to attach variant stocks:", err)
    return { ...data, variants: DEFAULT_3D_SHAKER_DATA.variants.map((variant) => ({ ...variant, stock: 0 })) }
  }
}

export async function get3DShakerData(): Promise<ThreeDShakerData> {
  try {
    const existing = await (db as any).heroBanner.findFirst({
      where: { category: "3d_shaker" },
    })

    return attachVariantStocks(existing ? parseBannerRecord(existing) : DEFAULT_3D_SHAKER_DATA)
  } catch (err) {
    console.error("Failed to load 3D shaker data:", err)
    return DEFAULT_3D_SHAKER_DATA
  }
}
