import { formatINR } from "./format-price";
import { isShakerCatalogSlug, SHAKER_PRICE, SHAKER_TITLE } from "./shaker-product";
import { formatCapacity } from "./format-capacity";
import {
  GYM_BAG_DETAILS, GYM_BAG_FEATURES, GYM_BAG_PRICE, gymBagCardDetails, isGymBagSlug,
} from "./gym-bag-product";

export const GYM_TOWEL_SLUG = "favior-luxury-gym-towel";
export const GYM_KIT_SLUG = "favior-complete-gym-kit";
const gymTowelPrice = 299;

export const gymTowelDetails = {
  card: {
    name: "FAVIOR Premium Gym Towel",
    desc: "A gym towel for wiping sweat between sets and during floor workouts.",
    price: formatINR(gymTowelPrice),
    originalPrice: undefined,
  },
  numericPrice: gymTowelPrice,
  description: "Keep the towel beside your bench or mat so you can wipe your face and hands between sets. Pack it with a change of clothes if you’re heading straight to work or class after training.",
  features: [
    "Use between sets to dry your hands and face",
    "Keep it beside your mat during floor exercises",
  ],
  highlight: "Keep a towel within reach",
  highlightDescription: "Carry a dedicated workout towel so you have one handy at the bench, on the mat or at sports practice.",
  image: "/favior_luxury_towel.jpg",
};

const gymBagDetails = {
  card: gymBagCardDetails,
  numericPrice: GYM_BAG_PRICE,
  description: GYM_BAG_DETAILS,
  features: GYM_BAG_FEATURES,
  highlight: "Pack for the gym in one bag",
  highlightDescription: "Use the front zip pocket to keep small items such as keys or a membership card easy to reach.",
  image: "/favior_heritage_duffle_bag.jpg",
};

const gymKitItems = [
  { name: "Premium gym bag", price: GYM_BAG_PRICE },
  { name: "Premium gym shaker", price: Number(SHAKER_PRICE) },
  { name: "Premium gym towel", price: gymTowelDetails.numericPrice },
];

const gymKitPrice = gymKitItems.reduce((total, item) => total + item.price, 0);

export const gymKitDetails = {
  card: {
    name: "Favior Complete Gym Kit",
    desc: "Start with a gym bag, a shaker for your drink and a towel for between sets.",
    price: formatINR(gymKitPrice),
    originalPrice: undefined,
  },
  numericPrice: gymKitPrice,
  description: "The kit contains one bag, one shaker and one towel. Use the bag to carry your gear, bring the shaker to your session and keep the towel close between sets.",
  features: gymKitItems.map(({ name, price }) => `${name} · ${formatINR(price)}`),
  highlight: "Three pieces for one gym session",
  highlightDescription: "Choose the kit if you need all three items for your first gym session or want to replace them together.",
  image: "/favior_complete_gym_kit.jpg",
};

export function getFitnessProductDetails(slug?: string) {
  if (slug === GYM_TOWEL_SLUG || slug === "the-brume") return gymTowelDetails;
  if (isGymBagSlug(slug)) return gymBagDetails;
  if (slug === GYM_KIT_SLUG) return gymKitDetails;
}

export function getStorefrontProductName(name: string, slug?: string) {
  if (isShakerCatalogSlug(slug)) return SHAKER_TITLE;
  return getFitnessProductDetails(slug)?.card.name ?? formatCapacity(name);
}
