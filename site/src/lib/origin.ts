import json from "#lib/origin.json";

/** One folder of `src/shadcn` against upstream's copy, as `site/scripts/origin.ts` finds it. */
export type ShadcnPart = {
  /** How many files upstream ships. */
  files: number;
  /** How many of those we changed or dropped. */
  changed: number;
  /** We wrap it in `src/ui`, so `src/shadcn` holds the untouched original. */
  wrapped?: boolean;
  /** Components in the folder that upstream doesn't have, relative to `src/shadcn`. */
  added?: string[];
};

export const ORIGINS = ["shadcn", "edited", "ours"] as const;
export type Origin = (typeof ORIGINS)[number];

export const ORIGIN_LABEL: Record<Origin, string> = {
  shadcn: "shadcn",
  edited: "shadcn, edited",
  ours: "Ours",
};

export type OriginInfo = {
  origin: Origin;
  /** Upstream's files behind it, and how many we changed. Both 0 when it's ours. */
  files: number;
  changed: number;
  /** Its page on shadcn-svelte.com. */
  docs?: string;
  /** Its untouched original, which the repo keeps beside our version. */
  original?: string;
  /** Ours wraps the original and never edits it. */
  wrapped?: boolean;
  /** The shadcn parts it imports, by slug. */
  builtOn: string[];
};

const parts = json as Record<string, ShadcnPart | undefined>;
/** A shadcn part, or our wrapper of one. */
const FOLDER = /^packages\/ui\/src\/(?:shadcn|ui)\//;

/** Where a component comes from, read off its source files (repo-relative, the main one first)
 * and the components it imports. */
export function originOf(component: {
  slug: string;
  files: readonly string[];
  uses: readonly string[];
}): OriginInfo {
  const { slug, files, uses } = component;
  const builtOn = uses.filter((name) => parts[name]);
  const own = files.filter((file) => FOLDER.test(file)).map((f) => f.replace(FOLDER, ""));
  const main = FOLDER.test(files[0] ?? "") ? own[0] : undefined;
  const folder = main?.split("/")[0];
  if (!main || !folder || parts[folder]?.added?.includes(main))
    return { origin: "ours", files: 0, changed: 0, builtOn };

  // A recipe (Combobox, Date Picker) has no folder of its own, so it's as edited as its parts.
  const behind = new Set(folder === slug ? [slug] : [folder, ...builtOn]);
  let [total, changed] = [0, 0];
  for (const name of behind) {
    total += parts[name]?.files ?? 0;
    changed += parts[name]?.changed ?? 0;
  }
  const wrapped = parts[folder]?.wrapped;
  const home = wrapped ? "src/shadcn" : ".upstream/shadcn";
  return {
    origin: changed ? "edited" : "shadcn",
    files: total,
    changed,
    docs: `https://shadcn-svelte.com/docs/components/${slug}`,
    original: `https://github.com/heyramzi/ui/tree/main/packages/ui/${home}/${folder}`,
    wrapped,
    builtOn,
  };
}
