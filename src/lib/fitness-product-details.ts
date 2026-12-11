import { formatINR } from "./format-price";
import {
  GYM_BAG_DETAILS, GYM_BAG_FEATURES, GYM_BAG_PRICE, gymBagCardDetails, isGymBagSlug,
} from "./gym-bag-product";

export const GYM_TOWEL_SLUG = "favior-luxury-gym-towel";

export const gymTowelDetails = {
  card: {
    name: "FAVIOR Premium Gym Towel",
    desc: "A practical workout towel for your daily gym and fitness routine.",
    price: formatINR(299),
    originalPrice: undefined,
  },
  numericPrice: 299,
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

export function getFitnessProductDetails(slug?: string) {
  if (slug === GYM_TOWEL_SLUG || slug === "the-brume") return gymTowelDetails;
  if (isGymBagSlug(slug)) return gymBagDetails;
}
