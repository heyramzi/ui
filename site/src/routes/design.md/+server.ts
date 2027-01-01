import { designRules, textFile } from "#lib/llms.js";

export const prerender = true;

export const GET = () => textFile(designRules, "text/markdown");
