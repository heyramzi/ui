/** The four layers DESIGN.md sets. A layer only builds on the ones before it. */
export const LAYERS = ["token", "atom", "molecule", "organism"] as const;
export type Layer = (typeof LAYERS)[number];

/** One place the source breaks a DESIGN.md rule, as `site/scripts/atlas.ts` finds it. */
export type Finding = {
  rule: string;
  severity: "high" | "medium" | "low";
  /** Repo-relative. */
  file: string;
  line: number;
  /** The code as written, cut to a line. */
  found: string;
  /** What to use in its place. */
  fix: string;
};

/** One motion the source declares: a CSS transition or keyframe, or a Svelte transition. */
export type Motion = {
  kind: "transition" | "keyframes" | "svelte" | "class";
  name: string;
  file: string;
  line: number;
};

/** One demo page of the kit, with what its source is made of. */
export type AtlasItem = {
  slug: string;
  layer: Layer;
  /** Changes when any of `files` changes, so an approval given to older code shows as changed. */
  hash: string;
  /** Repo-relative, the main component first. */
  files: string[];
  lines: number;
  /** Slugs this one imports, and the slugs that import it. */
  uses: string[];
  usedBy: string[];
  motion: Motion[];
  /** The transitions.dev slugs its motion comes from. */
  motionFrom: string[];
  findings: Finding[];
};

export type Atlas = {
  items: AtlasItem[];
  /** Exported component files no demo page covers, so the workbench can't show them. */
  unlisted: {
    file: string;
    usedBy: string[];
    /** The site page that shows it, if one does. */ page?: string;
  }[];
};
