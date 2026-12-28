import type { Recipe, RecipeVariant } from "#lib/recipes/groups.js";
import { SITE } from "#lib/twin.js";

/** One look of a recipe as a brief for a coding agent. */
export function recipePrompt(recipe: Recipe, variant: RecipeVariant, source: string): string {
  const look = recipe.variants.length > 1 ? ` as the ${variant.title.toLowerCase()} version` : "";
  return `Add the "${recipe.title}" chart${look} to this Svelte 5 project, with \`@heyramzi/ui\`.

${recipe.note}

Code:

\`\`\`svelte
${source}
\`\`\`

Rules:

- If the project already draws this chart, restyle that one and keep its data.
- Swap the sample data for the project's own. Keep the layout, the colours and the number formats.
- Use the components from the package. Don't copy their source or rebuild them.
- Colours come from the kit's tokens, such as \`var(--chart-1)\`, so dark mode works.
- If the project doesn't have \`@heyramzi/ui\` yet, set it up first: ${SITE}/docs/installation.md

Read about all the props at ${SITE}/components/${variant.part}.md
`;
}
