import { loadGuide } from "#lib/guides/index.js";
import { guideMarkdown } from "#lib/guides/markdown.js";
import { textFile } from "#lib/llms.js";

export const prerender = true;

export const GET = async () => {
  const found = await loadGuide("");
  if (!found) throw new Error("docs.md: the introduction isn't in the guides list");
  return textFile(guideMarkdown(found), "text/markdown");
};
