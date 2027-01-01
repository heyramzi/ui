import { moved } from "#lib/moved.js";
import { twinOf } from "#lib/twin.js";
import { assetDocs, handleMcp } from "#src/mcp/server.js";

const LLMS_LINK = '</llms.txt>; rel="describedby"; type="text/plain"';

export interface Env {
  ASSETS: { fetch: typeof fetch };
}

/** Where an old component page went, its Markdown twin too. */
function movedTo(pathname: string): string | undefined {
  const [, slug = "", twin = ""] = /^\/components\/([^/.]+)(\.md)?\/?$/.exec(pathname) ?? [];
  const to = moved[slug];
  return to && `/components/${to}${twin}`;
}

// The site is public: the Worker serves the built assets, and `/mcp` answers agents from them.
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const to = movedTo(url.pathname);
    if (to) return Response.redirect(`${url.origin}${to}`, 301);
    if (url.pathname === "/mcp" || url.pathname === "/mcp/")
      return handleMcp(request, assetDocs(env.ASSETS, url.origin));
    const isTwin = url.pathname.endsWith(".md");
    // An agent asking a page's own address for Markdown gets the twin, without a redirect.
    const asked = (request.headers.get("accept") ?? "").includes("text/markdown");
    const twin = !isTwin && asked ? twinOf(url.pathname) : undefined;
    const response = await env.ASSETS.fetch(
      twin ? new Request(new URL(twin, url), request) : request,
    );
    if (isTwin && response.status === 404) return missingTwin(url);

    const out = new Response(response.body, response);
    out.headers.append("link", LLMS_LINK);
    // WHY: a component's .md twin is for agents. Google crawled 47 of them and left each as
    // "crawled, not indexed", beside the HTML page that is the real result. noindex keeps them out
    // of the index on purpose, and the canonical link points at that page.
    if ((isTwin || twin) && response.ok) {
      const page = isTwin ? url.pathname.slice(0, -3).replace(/^\/index$/, "/") : url.pathname;
      out.headers.set("x-robots-tag", "noindex");
      // `/design.md` has no HTML page to point at.
      if (twinOf(page)) out.headers.append("link", `<${url.origin}${page}>; rel="canonical"`);
    }
    if (twinOf(url.pathname)) out.headers.append("vary", "Accept");
    return out;
  },
};

/** A 404 an agent can act on, in place of the HTML error page. */
function missingTwin(url: URL): Response {
  const body = `# Not found\n\nNo page at ${url.pathname}. Every page is listed in ${url.origin}/llms.txt.\n`;
  return new Response(body, {
    status: 404,
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      "x-robots-tag": "noindex",
      link: LLMS_LINK,
    },
  });
}
