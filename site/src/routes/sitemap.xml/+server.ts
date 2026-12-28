import { guideHref, guides } from "#lib/guides/index.js";
import { SITE, textFile } from "#lib/llms.js";
import { cards, sections } from "#lib/nav.js";

export const prerender = true;

// Every page route, read off the folder tree so a new page joins the sitemap unasked.
const sources = import.meta.glob<string>("/src/routes/**/+page.svelte", {
  query: "?raw",
  import: "default",
  eager: true,
});
// WHY: a page that tells robots noindex has no place in the sitemap. /layer-check (a dev check)
// sat in it, and Search Console mailed "pages in a sitemap excluded by noindex" (TSK-4921).
const noindex = /<meta\s+name=["']robots["']\s+content=["'][^"']*noindex/i;
const pages = Object.keys(sources).filter((file) => !noindex.test(sources[file]));
// Whole modules, since most never export `prerender` and a named glob import fails the build.
const optionModules = import.meta.glob<{ prerender?: boolean }>(
  ["/src/routes/**/+page.ts", "/src/routes/**/+layout.ts"],
  { eager: true },
);

/** SvelteKit's own order: the page's setting, then the closest layout's that has one. */
function isPrerendered(page: string): boolean {
  const own = optionModules[page.replace(/\.svelte$/, ".ts")]?.prerender;
  if (own !== undefined) return own;
  for (let dir = page; dir.startsWith("/src/routes/");) {
    dir = dir.slice(0, dir.lastIndexOf("/"));
    const inherited = optionModules[`${dir}/+layout.ts`]?.prerender;
    if (inherited !== undefined) return inherited;
  }
  return true;
}

/** The values a dynamic route is prerendered with, matching each route's own `entries()`. */
const expansions: Record<string, () => string[]> = {
  "/[section]": () => sections.map((s) => `/${s.id}`),
  "/docs/[[guide]]": () => guides.map((g) => guideHref(g.slug)),
  "/components/[slug]": () => cards.map((c) => `/components/${c.slug}`),
};

function paths(): string[] {
  const out: string[] = [];
  for (const file of pages) {
    if (!isPrerendered(file)) continue;
    const route = file.replace(/^\/src\/routes/, "").replace(/\/\+page\.svelte$/, "") || "/";
    const pattern = route.replace(/\/\([^)]+\)/g, "") || "/";
    if (!pattern.includes("[")) {
      out.push(pattern);
      continue;
    }
    const expand = expansions[pattern];
    if (!expand) throw new Error(`sitemap: no expansion for dynamic route "${pattern}"`);
    out.push(...expand());
  }
  return [...new Set(out)].sort();
}

const escapeXml = (s: string) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

export function GET() {
  const urls = paths().map((p) => `  <url><loc>${escapeXml(SITE + p)}</loc></url>`);
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`;
  return textFile(body, "application/xml");
}
