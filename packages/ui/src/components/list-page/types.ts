import type { PhosphorIcon } from "#src/lib/icon-types.js";

export type ViewMode = "list" | "board" | "grid";

export type FilterFacetOption = {
  value: string;
  label: string;
  /** A Phosphor icon ahead of the label. For a flag or a status, pass `mark` to `FilterFacets`. */
  icon?: PhosphorIcon;
};

/** One thing a list can be filtered by, such as its status, and the values it takes. */
export type FilterFacet = {
  id: string;
  label: string;
  options: readonly FilterFacetOption[];
  /** The values that are on. */
  selected: readonly string[];
  onToggle: (value: string) => void;
  /** `radio` when only one value can be on. */
  variant?: "checkbox" | "radio";
};
