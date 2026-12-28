import { twinOf } from "#lib/twin.js";
import { assetDocs, handleMcp } from "#src/mcp/server.js";

const LLMS_LINK = '</llms.txt>; rel="describedby"; type="text/plain"';

export interface Env {
  ASSETS: { fetch: typeof fetch };
}

// WHY: a removed or renamed page keeps its links on the web, and Google reports the 404 until it
// lands on the page that replaced it. ThinkingDots became a label on TypingDots (TSK-2171), and
// /components/ai-thinking still drew "Not found (404)" in Search Console (TSK-4921). Bubble's parts
// moved into Message (TSK-5090). Data table was the parts Table view is made of (TSK-5159).
const moved: Record<string, string> = {
  "/components/ai-thinking": "/components/chat-typing",
  "/components/bubble": "/components/message",
  "/components/bubble.md": "/components/message.md",
  "/components/data-table": "/components/table-view",
  "/components/data-table.md": "/components/table-view.md",
};

// The site is public: the Worker serves the built assets, and `/mcp` answers agents from them.
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const to = moved[url.pathname.replace(/\/$/, "")];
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
      out.headers.append("link", `<${url.origin}${page}>; rel="canonical"`);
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
