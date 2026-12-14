import type { Product } from "@/components/ProductCard";
import { GYM_BAG_PRICE, gymBagCardDetails } from "@/lib/gym-bag-product";
import { GYM_KIT_SLUG, gymKitDetails, gymTowelDetails } from "@/lib/fitness-product-details";
import type {
  CollectionDetail,
  CollectionCategory,
  CollectionCategoryKey,
} from "@/types/collection";

export interface CatalogItem extends Product {
  category: CollectionCategoryKey;
  numericPrice: number;
  inStock: boolean;
  colorName?: string;
  isNew?: boolean;
}

export const catalogProducts: CatalogItem[] = [
  {
    id: "p1",
    ...gymBagCardDetails,
    numericPrice: GYM_BAG_PRICE,
    rating: 4.9,
    reviews: 142,
    badge: "BESTSELLER",
    category: "bundles",
    inStock: true,
    colorName: "Midnight Black",
    img: "/favior_heritage_duffle_bag.jpg",
    gallery: [
      "/favior_heritage_duffle_bag.jpg",
    ],
    swatches: ["#111111"],
  },
  {
    id: "p2",
    slug: "favior-pro-series-shaker-stealth-black",
    name: "Favior Phantom Shaker (700ml)",
    desc: "Shatterproof BPA-free Tritan with cyclone turbine mixing wheel and 100% leak-proof lid.",
    price: "₹899",
    originalPrice: "₹1,299",
    numericPrice: 899,
    rating: 4.8,
    reviews: 98,
    badge: "ESSENTIAL",
    category: "shakers",
    inStock: true,
    colorName: "Stealth Black",
    img: "/favior_pro_shaker_black.jpg",
    gallery: [
      "/favior_pro_shaker_black.jpg",
      "/favior_pro_shaker_nude.jpg",
    ],
    swatches: ["#111111", "#D2B48C"],
  },
  {
    id: "p3",
    slug: GYM_KIT_SLUG,
    ...gymKitDetails.card,
    numericPrice: gymKitDetails.numericPrice,
    rating: 5.0,
    reviews: 215,
    badge: "COMBO PACK",
    category: "bundles",
    inStock: true,
    colorName: "Midnight Black",
    img: "/favior_complete_gym_kit.jpg",
    gallery: [
      "/favior_complete_gym_kit.jpg",
    ],
    swatches: ["#111111"],
  },
  {
    id: "p4",
    ...gymTowelDetails.card,
    numericPrice: gymTowelDetails.numericPrice,
    category: "accessories",
    inStock: true,
    colorName: "Deep Slate",
    img: "/favior_luxury_towel.jpg",
    gallery: [
      "/favior_luxury_towel.jpg",
    ],
    swatches: ["#1a1a1a"],
  },
  {
    id: "c1",
    name: "Pro Stainless Steel Shaker — Matte",
    desc: "750ml large capacity kitchen-grade 18/8 stainless steel bottle with acoustic leak-proof gasket.",
    price: "₹1,699",
    originalPrice: "₹2,199",
    numericPrice: 1699,
    rating: 4.9,
    reviews: 110,
    badge: "ONLINE EXCLUSIVE",
    category: "shakers",
    inStock: true,
    colorName: "Pure White",
    img: "/favior_shaker_white.png",
    gallery: [
      "/favior_shaker_white.png",
      "/favior_kit_white.png",
      "/favior_pro_shaker_black.jpg",
    ],
    swatches: ["#ffffff", "#000000"],
  },
  {
    id: "c2",
    slug: "favior-pro-series-shaker-stealth-black",
    name: "Favior Phantom Shaker (700ml)",
    desc: "Shatterproof BPA-free Tritan with cyclone turbine mixing wheel and 100% leak-proof lid.",
    price: "₹899",
    originalPrice: "₹1,299",
    numericPrice: 899,
    rating: 4.8,
    reviews: 67,
    badge: "ESSENTIAL",
    category: "shakers",
    inStock: true,
    colorName: "Stealth Black",
    img: "/favior_pro_shaker_black.jpg",
    gallery: [
      "/favior_pro_shaker_black.jpg",
      "/favior_bands_white.png",
    ],
    swatches: ["#111111"],
  },
  {
    id: "c3",
    name: "Thermal Insulated Gym Flask 1L",
    desc: "1000ml double-wall thermal flask that preserves icy temperature for 24 hours without condensation.",
    price: "₹1,899",
    originalPrice: "₹2,499",
    numericPrice: 1899,
    rating: 4.9,
    reviews: 58,
    badge: "HIGH CAPACITY",
    category: "shakers",
    inStock: true,
    colorName: "Midnight Steel",
    img: "/favior_shaker_white.png",
    gallery: [
      "/favior_shaker_white.png",
      "/favior_bands_white.png",
    ],
    swatches: ["#191919", "#333333"],
  },
  {
    id: "c4",
    name: "Power Training Chalk & Grip Kit",
    desc: "100% pure magnesium carbonate block with breathable mesh storage pouch for zero-slip traction.",
    price: "₹649",
    originalPrice: "₹899",
    numericPrice: 649,
    rating: 4.7,
    reviews: 43,
    badge: "TRACTION",
    category: "accessories",
    inStock: true,
    colorName: "Classic White",
    img: "/favior_kit_white.png",
    gallery: [
      "/favior_kit_white.png",
      "/favior_bands_white.png",
    ],
    swatches: ["#f5f5f5"],
  },
  {
    id: "c5",
    name: "Total Performance Athlete Pack",
    desc: "The ultimate training suite: 2 insulated shakers, 2 sets of wrist wraps, loop bands, and gym bag.",
    price: "₹4,499",
    originalPrice: "₹5,999",
    numericPrice: 4499,
    rating: 5.0,
    reviews: 164,
    badge: "BEST VALUE",
    category: "bundles",
    inStock: true,
    colorName: "All-Black Collector Set",
    img: "/favior_kit_white.png",
    gallery: [
      "/favior_kit_white.png",
      "/favior_shaker_white.png",
      "/favior_pro_shaker_black.jpg",
    ],
    swatches: ["#000000"],
  },
  {
    id: "heritage-oval",
    name: "Heritage Oval Atelier Edition",
    desc: "Precision sculpted bio-acetate and polished 18/8 stainless steel collectors accessory edition.",
    price: "₹8,999",
    originalPrice: "₹10,500",
    numericPrice: 8999,
    rating: 4.9,
    reviews: 73,
    badge: "ATELIER",
    category: "accessories",
    inStock: true,
    colorName: "Glossy Bio-Acetate",
    img: "/favior_pro_shaker_black.jpg",
    gallery: [
      "/favior_pro_shaker_black.jpg",
      "/favior_shaker_white.png",
      "/favior_bands_white.png",
    ],
    swatches: ["#000000", "#6f5639", "#ebe8e1"],
  },
];

export const collectionCategories: CollectionCategory[] = [
  {
    key: "all",
    slug: "all",
    name: "All Products",
    count: catalogProducts.length,
  },
  {
    key: "shakers",
    slug: "shakers",
    name: "Shaker Bottles",
    count: catalogProducts.filter((p) => p.category === "shakers").length,
  },
  { key: "duffle-bags", slug: "duffle-bags", name: "Duffle Bags", count: 0 },
  { key: "gym-towels", slug: "gym-towels", name: "Gym Towels", count: 0 },
  {
    key: "bundles",
    slug: "bundles",
    name: "Gym Kits",
    count: catalogProducts.filter((p) => p.category === "bundles").length,
  },
  {
    key: "wristbands",
    slug: "wristbands",
    name: "Wrist Wraps",
    count: catalogProducts.filter((p) => p.category === "wristbands").length,
  },
  {
    key: "accessories",
    slug: "accessories",
    name: "Accessories",
    count: catalogProducts.filter((p) => p.category === "accessories").length,
  },
];

export function getAvailableCollectionCategories(products: CatalogItem[]) {
  const availableCategories = new Set(products.map(({ category }) => category));
  return collectionCategories.filter(({ key }) => key === "all" || availableCategories.has(key));
}

export const collectionsRegistry: Record<string, CollectionDetail> = {
  all: {
    slug: "all",
    title: "All Products",
    subtitle: "Complete Atelier Series",
    tagline: "Uncompromising engineering meets minimalist luxury aesthetics.",
    description:
      "Shop shaker bottles, duffle bags, gym towels and complete gym kits.",
    categoryKey: "all",
    breadcrumb: [
      { label: "Home", href: "/" },
      { label: "Collections", href: "/collections" },
      { label: "All Products" },
    ],
  },
  shakers: {
    slug: "shakers",
    title: "Gym Shakers",
    subtitle: "Everyday Fitness",
    tagline: "For protein mixing and hydration.",
    description: "Stylish, portable shakers for the gym, sports and travel.",
    categoryKey: "shakers",
    breadcrumb: [
      { label: "Home", href: "/" },
      { label: "Collections", href: "/collections" },
      { label: "Shakers" },
    ],
  },
  "duffle-bags": {
    slug: "duffle-bags",
    title: "Duffle Bags",
    subtitle: "Everyday Fitness",
    tagline: "Carry your workout essentials.",
    description: "Shop gym duffle bags for workouts, sports and short trips.",
    categoryKey: "duffle-bags",
    breadcrumb: [
      { label: "Home", href: "/" },
      { label: "Collections", href: "/collections" },
      { label: "Duffle Bags" },
    ],
  },
  "gym-towels": {
    slug: "gym-towels",
    title: "Gym Towels",
    subtitle: "Everyday Fitness",
    tagline: "For workouts and everyday use.",
    description: "Shop towels for the gym, sports and everyday training.",
    categoryKey: "gym-towels",
    breadcrumb: [
      { label: "Home", href: "/" },
      { label: "Collections", href: "/collections" },
      { label: "Gym Towels" },
    ],
  },
  wristbands: {
    slug: "wristbands",
    title: "Wrist Wraps & Lifting Straps",
    subtitle: "Maximal Joint Support",
    tagline: "Heavy-gauge elasticized weave engineered for heavy lifts.",
    description:
      "Reinforced custom hardware, heavy-gauge stitching, and dense elasticized webbing engineered to support your wrists under maximal loads.",
    categoryKey: "wristbands",
    breadcrumb: [
      { label: "Home", href: "/" },
      { label: "Collections", href: "/collections" },
      { label: "Wrist Wraps" },
    ],
  },
  accessories: {
    slug: "accessories",
    title: "Training Accessories",
    subtitle: "Performance Essentials",
    tagline: "Resistance loops, friction chalk, and premium gear bags.",
    description:
      "Essential training tools crafted from natural Malaysian latex, pure magnesium carbonate, and durable tactical textiles.",
    categoryKey: "accessories",
    breadcrumb: [
      { label: "Home", href: "/" },
      { label: "Collections", href: "/collections" },
      { label: "Accessories" },
    ],
  },
  bundles: {
    slug: "bundles",
    title: "Gym Kits",
    subtitle: "Curated Athlete Suites",
    tagline: "Complete gear combinations with built-in bundle savings.",
    description:
      "Shop complete gym kits with a duffle bag, shaker bottle and gym towel.",
    categoryKey: "bundles",
    breadcrumb: [
      { label: "Home", href: "/" },
      { label: "Collections", href: "/collections" },
      { label: "Gym Kits" },
    ],
  },
};

export function getCollectionBySlug(slug?: string): CollectionDetail {
  if (!slug || slug === "all-products" || slug === "catalog") {
    return collectionsRegistry.all;
  }
  const normalized = slug.toLowerCase().replace(/[^a-z0-9-]/g, "");
  if (collectionsRegistry[normalized]) {
    return collectionsRegistry[normalized];
  }
  // Alias checks
  if (normalized === "wrist-wraps" || normalized === "wristwraps" || normalized === "straps") {
    return collectionsRegistry.wristbands;
  }
  if (normalized === "gym-kits" || normalized === "kits" || normalized === "sets") {
    return collectionsRegistry.bundles;
  }
  if (normalized === "gym-accessories") {
    return collectionsRegistry.accessories;
  }
  return collectionsRegistry.all;
}

export function getProductsForCategory(categoryKey: CollectionCategoryKey): CatalogItem[] {
  if (categoryKey === "all") {
    return catalogProducts;
  }
  return catalogProducts.filter((item) => item.category === categoryKey);
}
