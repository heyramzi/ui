import { describe, expect, it } from "vite-plus/test";
import { moved } from "#lib/moved.js";
import { cardBySlug } from "#lib/nav.js";
import worker from "#src/worker.js";

const files: Record<string, [body: string, type: string]> = {
  "/": ["<h1>Home</h1>", "text/html"],
  "/work": ["<h1>Work</h1>", "text/html"],
  "/index.md": ["# Home", "text/markdown; charset=utf-8"],
  "/design.md": ["# Design rules", "text/markdown; charset=utf-8"],
  "/components/button": ["<h1>Button</h1>", "text/html"],
  "/components/button.md": ["# Button", "text/markdown; charset=utf-8"],
};

const env = {
  ASSETS: {
    fetch: async (input: RequestInfo | URL) => {
      const { pathname } = new URL(input instanceof Request ? input.url : String(input));
      const file = files[pathname];
      if (!file)
        return new Response("<h1>404</h1>", {
          status: 404,
          headers: { "content-type": "text/html" },
        });
      return new Response(file[0], { headers: { "content-type": file[1] } });
    },
  },
};
const get = (path: string, accept = "*/*") =>
  worker.fetch(new Request(`https://ui.heyramzi.com${path}`, { headers: { accept } }), env);

describe("the site's Markdown twins", () => {
  it("serves a twin at its .md address, out of the index, with the page as canonical", async () => {
    const button = await get("/components/button.md");
    expect(button.headers.get("x-robots-tag")).toBe("noindex");
    expect(button.headers.get("link")).toContain(
      '<https://ui.heyramzi.com/components/button>; rel="canonical"',
    );
    const home = await get("/index.md");
    expect(home.headers.get("link")).toContain('<https://ui.heyramzi.com/>; rel="canonical"');
  });

  it("names no canonical page for the design rules, which have no HTML one", async () => {
    const rules = await get("/design.md");
    expect(await rules.text()).toBe("# Design rules");
    expect(rules.headers.get("x-robots-tag")).toBe("noindex");
    expect(rules.headers.get("link")).not.toContain("canonical");
  });

  it("answers a page's own address in Markdown when asked, and in HTML otherwise", async () => {
    const markdown = await get("/components/button", "text/markdown");
    expect(await markdown.text()).toBe("# Button");
    expect(markdown.headers.get("x-robots-tag")).toBe("noindex");
    expect(markdown.headers.get("vary")).toBe("Accept");

    const html = await get("/components/button");
    expect(await html.text()).toBe("<h1>Button</h1>");
    expect(html.headers.get("x-robots-tag")).toBeNull();
    expect(html.headers.get("vary")).toBe("Accept");
    expect(html.headers.get("link")).toContain("/llms.txt");
  });

  it("keeps HTML for a page with no twin", async () => {
    const work = await get("/work", "text/markdown");
    expect(await work.text()).toBe("<h1>Work</h1>");
  });

  it("answers a missing .md page in Markdown, still a 404", async () => {
    const missing = await get("/components/nope.md");
    expect(missing.status).toBe(404);
    expect(missing.headers.get("content-type")).toContain("text/markdown");
    expect(await missing.text()).toContain("/llms.txt");
  });
});

describe("a page whose part was renamed", () => {
  it("lands on the part that replaced it, its twin too", async () => {
    const page = await get("/components/language-flag");
    expect(page.status).toBe(301);
    expect(page.headers.get("location")).toBe("https://ui.heyramzi.com/components/flag");
    const twin = await get("/components/bubble.md");
    expect(twin.headers.get("location")).toBe("https://ui.heyramzi.com/components/message.md");
  });

  it("points only at pages that exist, from names that don't", () => {
    for (const [from, to] of Object.entries(moved)) {
      expect(cardBySlug(from), from).toBeUndefined();
      expect(cardBySlug(to ?? ""), to).toBeDefined();
    }
  });
});
