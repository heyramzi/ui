import { error, redirect } from "@sveltejs/kit";
import { moved } from "#lib/moved.js";
import type { LayoutLoadEvent } from "./$types";

// A local tool: only the dev server has it. The public build answers 404 and ships none of its code.
export const prerender = false;

export function load({ url }: LayoutLoadEvent) {
  if (!import.meta.env.DEV) error(404, "Not found");
  // An old link names a part by the name it had then.
  const to = moved[url.searchParams.get("c") ?? ""];
  if (!to) return;
  const next = new URL(url);
  next.searchParams.set("c", to);
  redirect(307, `${next.pathname}${next.search}`);
}
