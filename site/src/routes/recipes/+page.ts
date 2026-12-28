import { loadRecipes } from "#lib/recipes/index.js";

export const prerender = true;

export const load = async () => ({ groups: await loadRecipes() });
