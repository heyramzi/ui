import type { Component } from "svelte";
import type { Row } from "#lib/playground/sample.js";

/** What a file in `plays/` takes. `Fixed` names the required props its markup sets itself. */
export type PlayProps<Props, Fixed extends PropertyKey = never, Data = Row[]> = {
  props: Omit<Props, Fixed>;
  data: Data;
};

export type Play = { component: Component<{ props: object; data: Row[] }>; source: string };

const components = import.meta.glob<{ default: Play["component"] }>("./plays/*.svelte");
const sources = import.meta.glob<string>("./plays/*.svelte", { query: "?raw", import: "default" });
const path = (slug: string) => `./plays/${slug}.svelte`;

/** Every slug with an instance the controls can drive. The others show their demo. */
export const playable = Object.keys(components).map((file) => file.slice(8, -7));
export const hasPlay = (slug: string) => path(slug) in components;

export async function loadPlay(slug: string): Promise<Play | null> {
  if (!hasPlay(slug)) return null;
  const [module, source] = await Promise.all([components[path(slug)](), sources[path(slug)]()]);
  return { component: module.default, source };
}
