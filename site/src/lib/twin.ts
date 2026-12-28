export const SITE = "https://ui.heyramzi.com";

/** The Markdown address of a page that has one: home, the guides, the recipes and every component. */
export function twinOf(pathname: string): string | undefined {
  const path = pathname.replace(/\/$/, "");
  if (!path) return "/index.md";
  if (path === "/docs" || path === "/recipes" || /^\/(docs|components)\/[^/.]+$/.test(path))
    return `${path}.md`;
  return undefined;
}
