import { db } from "@/lib/db"

export type ThreeDShakerVariant = {
  name: string
  price: string
  desc?: string
  stock?: number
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
  title: "FAVIOR SHAKER",
  subtitle: "Pro Series",
  description: "Engineered for the dedicated athlete. Leak-proof guarantee with a premium matte finish.",
  modelSrc: "/3d model/favior.glb",
  fallbackImage: "/favior_pro_shaker_black.jpg",
  features: [
    "Premium Food-Grade Stainless Steel",
    "Double-wall vacuum insulation",
  ],
  variants: [
    { name: "300ml", price: "599", desc: "Pro Series • 300ml" },
    { name: "750ml", price: "1,499", desc: "Pro Series • 750ml" },
  ],
  topMarquee: "FAVIOR PRO SERIES • LEAK-PROOF GUARANTEE • FOOD-GRADE STAINLESS STEEL • DOUBLE-WALL VACUUM •",
  bottomMarquee: "PREMIUM PERFORMANCE • ENGINEERED FOR ATHLETES • MATTE BLACK FINISH • 300ML / 750ML •",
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

function getVariantProductSlug(sizeName: string) {
  return `favior-pro-shaker-${sizeName.trim().toLowerCase().replace(/\s+/g, "-")}`
}

async function attachVariantStocks(data: ThreeDShakerData): Promise<ThreeDShakerData> {
  try {
    const slugs = data.variants.map((v) => getVariantProductSlug(v.name))
    const products = await db.product.findMany({
      where: { slug: { in: slugs } },
      select: { slug: true, quantity: true },
    })
    const stockBySlug = new Map(products.map((p) => [p.slug.toLowerCase(), p.quantity]))
    return {
      ...data,
      variants: data.variants.map((v) => {
        const slug = getVariantProductSlug(v.name).toLowerCase()
        const dbQty = stockBySlug.get(slug)
        return {
          ...v,
          stock: typeof dbQty === "number" ? dbQty : typeof v.stock === "number" ? v.stock : 100,
        }
      }),
    }
  } catch (err) {
    console.error("Failed to attach variant stocks:", err)
    return data
  }
}

export async function get3DShakerData(): Promise<ThreeDShakerData> {
  try {
    const existing = await (db as any).heroBanner.findFirst({
      where: { category: "3d_shaker" },
    })

    if (!existing) {
      // Seed initial 3D shaker banner record
      const extraPayload = JSON.stringify({
        subtitle: DEFAULT_3D_SHAKER_DATA.subtitle,
        features: DEFAULT_3D_SHAKER_DATA.features,
        variants: DEFAULT_3D_SHAKER_DATA.variants,
        topMarquee: DEFAULT_3D_SHAKER_DATA.topMarquee,
        bottomMarquee: DEFAULT_3D_SHAKER_DATA.bottomMarquee,
      })

      const created = await (db as any).heroBanner.create({
        data: {
          title: DEFAULT_3D_SHAKER_DATA.title,
          category: "3d_shaker",
          caption: DEFAULT_3D_SHAKER_DATA.description,
          src: DEFAULT_3D_SHAKER_DATA.modelSrc,
          mobileSrc: DEFAULT_3D_SHAKER_DATA.fallbackImage,
          alt: "Favior 3D Shaker",
          cta: DEFAULT_3D_SHAKER_DATA.subtitle,
          linkUrl: extraPayload,
          sortOrder: 99,
          isActive: true,
        },
      })
      return attachVariantStocks(parseBannerRecord(created))
    }

    return attachVariantStocks(parseBannerRecord(existing))
  } catch (err) {
    console.error("Failed to load 3D shaker data:", err)
    return DEFAULT_3D_SHAKER_DATA
  }
}

export async function update3DShakerData(data: Partial<ThreeDShakerData>): Promise<ThreeDShakerData> {
  const current = await get3DShakerData()

  const updatedTitle = data.title !== undefined ? data.title : current.title
  const updatedSubtitle = data.subtitle !== undefined ? data.subtitle : current.subtitle
  const updatedDescription = data.description !== undefined ? data.description : current.description
  const updatedModelSrc = data.modelSrc !== undefined ? data.modelSrc : current.modelSrc
  const updatedFallbackImage = data.fallbackImage !== undefined ? data.fallbackImage : current.fallbackImage
  const updatedFeatures = data.features !== undefined ? data.features : current.features
  const updatedVariants = data.variants !== undefined ? data.variants : current.variants
  const updatedTopMarquee = data.topMarquee !== undefined ? data.topMarquee : current.topMarquee
  const updatedBottomMarquee = data.bottomMarquee !== undefined ? data.bottomMarquee : current.bottomMarquee
  const updatedIsActive = data.isActive !== undefined ? data.isActive : current.isActive

  const extraPayload = JSON.stringify({
    subtitle: updatedSubtitle,
    features: updatedFeatures,
    variants: updatedVariants,
    topMarquee: updatedTopMarquee,
    bottomMarquee: updatedBottomMarquee,
  })

  const updatedRecord = await (db as any).heroBanner.update({
    where: { id: current.id },
    data: {
      title: updatedTitle,
      caption: updatedDescription,
      src: updatedModelSrc,
      mobileSrc: updatedFallbackImage,
      cta: updatedSubtitle,
      linkUrl: extraPayload,
      isActive: updatedIsActive,
    },
  })

  // Sync each variant's stock & price to its corresponding Product record in DB
  try {
    const shakerCategory =
      (await db.category.findFirst({ where: { slug: "shakers" } })) ||
      (await db.category.findFirst())

    for (const variant of updatedVariants) {
      if (!variant.name) continue
      const slug = getVariantProductSlug(variant.name)
      const numericStock =
        typeof variant.stock === "number" && Number.isFinite(variant.stock)
          ? Math.max(0, Math.floor(variant.stock))
          : 100
      const cleanPrice = String(variant.price || "599").replace(/[^0-9.]/g, "") || "599"

      const existingProduct = await db.product.findUnique({ where: { slug } })
      if (existingProduct) {
        await db.product.update({
          where: { id: existingProduct.id },
          data: {
            quantity: numericStock,
            price: cleanPrice,
            mainImage: updatedFallbackImage || existingProduct.mainImage,
          },
        })
      } else if (shakerCategory) {
        await db.product.create({
          data: {
            slug,
            name: `${updatedTitle} (${variant.name})`,
            subtitle: updatedSubtitle,
            price: cleanPrice,
            oldPrice: cleanPrice,
            rating: 4.9,
            reviewsCount: "48",
            description: updatedDescription,
            mainImage: updatedFallbackImage || "/favior_pro_shaker_black.jpg",
            quantity: numericStock,
            categoryId: shakerCategory.id,
            sizes: [variant.name],
          },
        })
      }
    }
  } catch (err) {
    console.error("Failed to sync 3D shaker variant inventory to products:", err)
  }

  return attachVariantStocks(parseBannerRecord(updatedRecord))
}
