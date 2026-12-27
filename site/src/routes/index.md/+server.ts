import { llmsIndex, textFile } from "#lib/llms.js";

export const prerender = true;

// The home page is a grid of live demos, so its Markdown twin is the index that names them all.
export const GET = () => textFile(llmsIndex(), "text/markdown");
