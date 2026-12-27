import api from "#lib/component-api.json";
import type { ApiPart } from "#lib/ComponentApi.svelte";
import { creditsOf } from "#lib/credits.js";
import { itemBySlug, originFor } from "#lib/workbench/kit.js";
import type { PageServerLoadEvent } from "./$types";

export const prerender = true;

const pages: Record<string, ApiPart[]> = api;

// Server-side so each prerendered page carries its own table, not all 118 in the client bundle.
export function load({ params }: PageServerLoadEvent) {
  const parts = pages[params.slug] ?? [];
  const item = itemBySlug(params.slug);
  return {
    api: parts.filter((part) => part.props.length || part.bases.length),
    credits: item ? creditsOf(item, originFor(item).docs) : [],
  };
}
