import type { ApiPart } from "#lib/ComponentApi.svelte";
import { cardBySlug } from "#lib/nav.js";
import { loadPlay } from "#lib/playground/play.js";
import { Playground } from "#lib/playground/playground.svelte.js";

/** A slug's playground on the values in `params`, or null when it has no live instance. */
export async function openPlayground(
  slug: string,
  params: Pick<URLSearchParams, "get">,
): Promise<Playground | null> {
  const [play, api] = await Promise.all([loadPlay(slug), import("#lib/component-api.json")]);
  if (!play) return null;
  const pages: Record<string, ApiPart[]> = api.default;
  const title = cardBySlug(slug)?.title ?? slug;
  const playground = new Playground({ slug, title, parts: pages[slug] ?? [], play });
  playground.read(params);
  return playground;
}
