import { cardOf } from "#lib/nav.js";
import type { Recipe, RecipeGroup } from "#lib/recipes/groups.js";

/** What a recipe can be found by: its title, note and effects, and each look with its chart. */
const wordsOf = (group: RecipeGroup, recipe: Recipe) =>
  [
    group.title,
    recipe.title,
    recipe.note,
    ...(recipe.effects ?? []),
    ...recipe.variants.flatMap(({ title, part }) => [title, cardOf(part).title]),
  ]
    .join(" ")
    .toLowerCase();

/** The groups with a recipe that holds every word of `query`, in any order. All of them without one. */
export function searchRecipes<G extends RecipeGroup>(groups: G[], query: string): G[] {
  // Someone who types "donuts" wants the donut.
  const words = query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => (word.length > 3 ? word.replace(/s$/, "") : word));
  return groups
    .map((group) => ({
      ...group,
      recipes: group.recipes.filter((recipe) => {
        const hay = wordsOf(group, recipe);
        return words.every((word) => hay.includes(word));
      }),
    }))
    .filter((group) => group.recipes.length > 0);
}
