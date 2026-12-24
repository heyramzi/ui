import { assetDocs, handleMcp } from "#src/mcp/server.js";

export interface Env {
  ASSETS: { fetch: typeof fetch };
}

// WHY: a removed or renamed page keeps its links on the web, and Google reports the 404 until it
// lands on the page that replaced it. ThinkingDots became a label on TypingDots (TSK-2171), and
// /components/ai-thinking still drew "Not found (404)" in Search Console (TSK-4921). Bubble's parts
// moved into Message (TSK-5090).
const moved: Record<string, string> = {
  "/components/ai-thinking": "/components/chat-typing",
  "/components/bubble": "/components/message",
  "/components/bubble.md": "/components/message.md",
};

// The site is public: the Worker serves the built assets, and `/mcp` answers agents from them.
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const to = moved[url.pathname.replace(/\/$/, "")];
    if (to) return Response.redirect(`${url.origin}${to}`, 301);
    if (url.pathname === "/mcp" || url.pathname === "/mcp/")
      return handleMcp(request, assetDocs(env.ASSETS, url.origin));
    const response = await env.ASSETS.fetch(request);
    // WHY: a component's .md twin is for agents. Google crawled 47 of them and left each as
    // "crawled, not indexed", beside the HTML page that is the real result. noindex keeps them out
    // of the index on purpose, and the canonical link points at that page.
    if (url.pathname.endsWith(".md") && response.ok) {
      const twin = new Response(response.body, response);
      twin.headers.set("x-robots-tag", "noindex");
      twin.headers.append("link", `<${url.origin}${url.pathname.slice(0, -3)}>; rel="canonical"`);
      return twin;
    }
    return response;
  },
};
