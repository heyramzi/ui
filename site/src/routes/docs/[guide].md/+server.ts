import { error } from "@sveltejs/kit";
import { guides, loadGuide } from "#lib/guides/index.js";
import { guideMarkdown } from "#lib/guides/markdown.js";
import { textFile } from "#lib/llms.js";
import type { EntryGenerator, RequestHandler } from "./$types";

export const prerender = true;

export const entries: EntryGenerator = () =>
  guides.filter((g) => g.slug).map((g) => ({ guide: g.slug }));

export const GET: RequestHandler = async ({ params }) => {
  const found = await loadGuide(params.guide);
  if (!found) error(404, "No guide here");
  return textFile(guideMarkdown(found), "text/markdown");
};
