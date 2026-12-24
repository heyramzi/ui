import { error } from "@sveltejs/kit";
import { sectionById, sections } from "#lib/nav.js";
import { loadPage } from "#lib/pages.js";
import { loadEntry } from "#lib/registry.js";
import type { PageLoadEvent } from "./$types";

export function entries() {
  return sections.map((s) => ({ section: s.id }));
}

/** The section and only its own demos, each on its own chunk. A full page is keyed by its href. */
export async function load({ params }: PageLoadEvent) {
  const section = sectionById(params.section);
  if (!section) error(404, "No such section");
  const loaded = await Promise.all(
    section.categories.flatMap((c) =>
      c.items.map(async (item) =>
        typeof item === "string"
          ? ([item, await loadEntry(item)] as const)
          : ([item.href, await loadPage(item.href, section.id, c.title)] as const),
      ),
    ),
  );
  return { section, demos: Object.fromEntries(loaded) };
}
