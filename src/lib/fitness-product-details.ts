import { formatINR } from "./format-price";
import { SHAKER_PRICE } from "./shaker-product";
import {
  GYM_BAG_DETAILS, GYM_BAG_FEATURES, GYM_BAG_PRICE, gymBagCardDetails, isGymBagSlug,
} from "./gym-bag-product";

export const GYM_TOWEL_SLUG = "favior-luxury-gym-towel";
export const GYM_KIT_SLUG = "favior-complete-gym-kit";
const gymTowelPrice = 299;

export const gymTowelDetails = {
  card: {
    name: "FAVIOR Premium Gym Towel",
    desc: "A practical workout towel for your daily gym and fitness routine.",
    price: formatINR(gymTowelPrice),
    originalPrice: undefined,
  },
  numericPrice: gymTowelPrice,
  description: "Stay fresh and comfortable during workouts with an everyday towel that's easy to carry with your fitness essentials. Take it to the gym, sports practice, yoga or on trips.",
  features: [
    "Practical design for regular use",
    "Suitable for gym, workouts, sports and yoga",
    "Easy to carry with your fitness essentials or while travelling",
  ],
  highlight: "Comfort and convenience for everyday workouts",
  image: "/favior_luxury_towel.jpg",
};

const gymBagDetails = {
  card: gymBagCardDetails,
  numericPrice: GYM_BAG_PRICE,
  description: GYM_BAG_DETAILS,
  features: GYM_BAG_FEATURES,
  highlight: "Practical storage, modern design",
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
    desc: "A gym bag, shaker and towel together in one kit.",
    price: formatINR(gymKitPrice),
    originalPrice: undefined,
  },
  numericPrice: gymKitPrice,
  description: "The kit includes one premium gym bag, one premium gym shaker and one premium gym towel.",
  features: gymKitItems.map(({ name, price }) => `${name} · ${formatINR(price)}`),
  highlight: "Three everyday workout essentials",
  image: "/favior_complete_gym_kit.jpg",
};

export function getFitnessProductDetails(slug?: string) {
  if (slug === GYM_TOWEL_SLUG || slug === "the-brume") return gymTowelDetails;
  if (isGymBagSlug(slug)) return gymBagDetails;
  if (slug === GYM_KIT_SLUG) return gymKitDetails;
}
