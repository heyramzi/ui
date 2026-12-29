import { defineBrand } from "@heyramzi/ui/brand";

// `brand` colours links and focus. The buttons, switch and badge follow `primary`, which stays
// near-black until a brand names it.
export const brands = [
  { name: "Neutral", brand: null },
  {
    name: "Indigo",
    brand: defineBrand({
      colors: {
        brand: "oklch(0.51 0.23 277)",
        brandOnDark: "oklch(0.72 0.16 277)",
        primary: "oklch(0.51 0.23 277)",
        primaryOnDark: "oklch(0.72 0.16 277)",
      },
    }),
  },
  {
    name: "Emerald",
    brand: defineBrand({
      colors: {
        brand: "oklch(0.52 0.14 163)",
        brandOnDark: "oklch(0.76 0.15 163)",
        primary: "oklch(0.52 0.14 163)",
        primaryOnDark: "oklch(0.76 0.15 163)",
      },
    }),
  },
  {
    name: "Coral",
    brand: defineBrand({
      colors: {
        brand: "oklch(0.64 0.19 30)",
        brandOnDark: "oklch(0.74 0.15 30)",
        primary: "oklch(0.64 0.19 30)",
        primaryForeground: "var(--gray-900)",
        primaryOnDark: "oklch(0.74 0.15 30)",
      },
    }),
  },
];
