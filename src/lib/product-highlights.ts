import type { HighlightBlock } from "@/types/product";
import { GYM_BAG_DETAILS, GYM_BAG_TITLE } from "@/lib/gym-bag-product";

export type ProductHighlight = HighlightBlock & { id: string };

export const DEFAULT_PRODUCT_HIGHLIGHTS: ProductHighlight[] = [
  {
    id: "product-highlight-steel",
    title: "Precision Food-Grade Steel",
    description:
      "Meticulously sculpted from aerospace-grade 18/8 stainless steel. Undergoes multi-stage vibration tumbling and precision polishing for exceptional tensile strength and lasting scratch resistance.",
    imageSrc: "/favior_pro_shaker_black.jpg",
    imageAlt: "Precision stainless steel detail view",
  },
  {
    id: "product-highlight-canvas",
    title: "Practical storage, modern design",
    description: GYM_BAG_DETAILS,
    imageSrc: "/favior_heritage_duffle_bag.jpg",
    imageAlt: GYM_BAG_TITLE,
  },
];

export const PRODUCT_HIGHLIGHT_IDS = DEFAULT_PRODUCT_HIGHLIGHTS.map(({ id }) => id);
