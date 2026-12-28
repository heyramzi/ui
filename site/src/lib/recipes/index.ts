import type { Component } from "svelte";
import type { Variant } from "#lib/DemoViewer.svelte";
import { cardOf } from "#lib/nav.js";
import { recipeGroups, type Recipe, type RecipeVariant } from "#lib/recipes/groups.js";
import { recipePrompt } from "#lib/recipes/prompt.js";

export {
  recipeGroups,
  recipesDescription,
  recipesIntro,
  recipesTitle,
} from "#lib/recipes/groups.js";
export type { Recipe, RecipeGroup } from "#lib/recipes/groups.js";

const components = import.meta.glob<{ default: Component }>("./*.svelte");
const sources = import.meta.glob<string>("./*.svelte", { query: "?raw", import: "default" });

// The files and the list stay one set, as they do for the examples.
const listed = new Set(
  recipeGroups
    .flatMap((group) => group.recipes.flatMap((recipe) => recipe.variants))
    .map((variant) => `./${variant.file}.svelte`),
);
for (const file of listed) {
  if (!components[file]) throw new Error(`recipes: groups.ts lists ${file}, which doesn't exist`);
}
for (const file of Object.keys(components)) {
  if (!listed.has(file)) throw new Error(`recipes: ${file} has no row in groups.ts`);
}

/** One look's source, two spaces deep, the way a copied file reads best. */
export const recipeSource = async ({ file }: RecipeVariant) =>
  (await sources[`./${file}.svelte`]()).trim().replaceAll("\t", "  ");

async function loadVariant(recipe: Recipe, variant: RecipeVariant): Promise<Variant> {
  const [mod, source] = await Promise.all([
    components[`./${variant.file}.svelte`](),
    recipeSource(variant),
  ]);
  const many = recipe.variants.length > 1;
  return {
    name: variant.file,
    title: variant.title,
    tag: variant.title,
    what: many ? `${variant.title} for ${recipe.title}` : `${recipe.title}, ${variant.title}`,
    entry: {
      ...cardOf(variant.part),
      title: many ? `${recipe.title}: ${variant.title}` : recipe.title,
      description: recipe.note,
      component: mod.default,
      source,
      sourceFiles: [],
    },
    prompt: recipePrompt(recipe, variant, source),
  };
}

/** Every recipe with its looks loaded, for the page that shows them all. */
export const loadRecipes = () =>
  Promise.all(
    recipeGroups.map(async (group) => ({
      ...group,
      recipes: await Promise.all(
        group.recipes.map(async (recipe) => ({
          ...recipe,
          looks: await Promise.all(recipe.variants.map((variant) => loadVariant(recipe, variant))),
        })),
      ),
    })),
  );
