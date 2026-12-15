import { formatINR } from "./format-price";

export const GYM_BAG_PRICE = 1599;
export const GYM_BAG_TITLE = "FAVIOR Premium Gym Bag";
export const GYM_BAG_DESCRIPTION = "A duffle for carrying a change of clothes, a towel and a shaker to the gym.";
export const GYM_BAG_DETAILS =
  "Pack a change of clothes, a towel and your training gear before you leave. The duffle can also carry your kit to sports practice or a short trip.";
export const GYM_BAG_FEATURES = [
  "Duffle shape for packing clothes and workout gear",
  "Front zip pocket for small items",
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
