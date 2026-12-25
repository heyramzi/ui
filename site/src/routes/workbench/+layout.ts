import { error } from "@sveltejs/kit";

// A local tool: only the dev server has it. The public build answers 404 and ships none of its code.
export const prerender = false;

export function load() {
  if (!import.meta.env.DEV) error(404, "Not found");
}
