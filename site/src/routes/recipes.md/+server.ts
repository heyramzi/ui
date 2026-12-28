import { recipesMarkdown, textFile } from "#lib/llms.js";

export const prerender = true;

export const GET = async () => textFile(await recipesMarkdown(), "text/markdown");
