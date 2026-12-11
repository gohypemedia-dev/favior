import { formatINR } from "./format-price";

export const GYM_BAG_PRICE = 1599;
export const GYM_BAG_TITLE = "FAVIOR Premium Gym Bag";
export const GYM_BAG_DESCRIPTION = "A stylish, practical gym bag for carrying your workout essentials.";
export const GYM_BAG_DETAILS =
  "Keep your workout accessories organised with practical storage and a clean, modern design. Use it for gym sessions, sports, short trips or everyday outings.";
export const GYM_BAG_FEATURES = [
  "Clean, sporty design",
  "Practical storage for workout essentials and accessories",
  "Suitable for gym, sports, short trips and everyday use",
];

export function isGymBagSlug(slug?: string) {
  return slug === "favior-heritage-gym-duffle-bag" ||
    slug === "favior-heritage-gym-duffle-bag-35l" ||
    slug === "the-havane";
}

export const gymBagCardDetails = {
  name: GYM_BAG_TITLE,
  desc: GYM_BAG_DESCRIPTION,
  price: formatINR(GYM_BAG_PRICE),
  originalPrice: undefined,
};
