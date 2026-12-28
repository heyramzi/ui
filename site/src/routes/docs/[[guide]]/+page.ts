import { error } from "@sveltejs/kit";
import { guides, loadGuide } from "#lib/guides/index.js";
import type { EntryGenerator, PageLoad } from "./$types";

export const entries: EntryGenerator = () => guides.map((g) => ({ guide: g.slug }));

export const load: PageLoad = async ({ params }) => {
  const found = await loadGuide(params.guide ?? "");
  if (!found) error(404, "No guide here");
  return found;
};
