import api from "#lib/component-api.json";
import type { ApiPart } from "#lib/ComponentApi.svelte";
import { creditsOf } from "#lib/credits.js";
import { controlsOf } from "#lib/playground/controls.js";
import { isShown, leadOf } from "#lib/playground/groups.js";
import { hasPlay } from "#lib/playground/play.js";
import { activeControls } from "#lib/playground/values.js";
import type { Settings } from "#lib/Viewer.svelte";
import { itemBySlug, originFor } from "#lib/workbench/kit.js";
import type { PageServerLoadEvent } from "./$types";

export const prerender = true;

const pages: Record<string, ApiPart[]> = api;

/** The settings the page opens on, so their panel has its place before its code loads. */
function settingsOf(slug: string, parts: ApiPart[]): Settings | null {
  if (!hasPlay(slug)) return null;
  const controls = activeControls(slug, controlsOf(slug, parts).controls, {});
  const rows = leadOf(controls).flatMap((name) => {
    const control = controls.find((one) => one.name === name);
    return control ? [{ name, label: control.label, kind: control.kind }] : [];
  });
  return rows.length ? { rows, more: controls.filter(isShown).length > rows.length } : null;
}

// Server-side so each prerendered page carries its own table, not all 118 in the client bundle.
export function load({ params }: PageServerLoadEvent) {
  const parts = pages[params.slug] ?? [];
  const item = itemBySlug(params.slug);
  return {
    api: parts.filter((part) => part.props.length || part.bases.length),
    settings: settingsOf(params.slug, parts),
    credits: item ? creditsOf(item, originFor(item).docs) : [],
  };
}
