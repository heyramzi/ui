import { mcpInstall } from "#lib/guides/agent-commands.js";
import type { Guide } from "#lib/guides/types.js";

const twin = "curl https://ui.heyramzi.com/components/tabs.md";

const rules = `## UI

- Build screens with \`@heyramzi/ui\`, a Svelte 5 component library.
- Before you write a component, look for it in https://ui.heyramzi.com/llms.txt
- Read a component's page before you use it, like https://ui.heyramzi.com/components/tabs.md
- Import each part from its own path, like \`@heyramzi/ui/shadcn/tabs\`.
- Take colours from the tokens, like \`bg-card\` and \`text-muted-foreground\`.`;

export default {
  sections: [
    {
      id: "copy-prompt",
      title: "Copy a prompt",
      body: [
        "The quickest way is the Copy prompt button. Paste what it copies into any agent, then say what you want to build.",
        {
          table: {
            head: ["Where it is", "What it copies"],
            rows: [
              [
                "The top of a component's page",
                "You get the description, the import line, the demo's code and the component's own source.",
              ],
              [
                "The bar over a live demo",
                "You get the example on show. If you changed its settings, they're in the code.",
              ],
              ["The top of a guide", "You get the whole guide as Markdown."],
              [
                "A recipe",
                "You get a full brief for that chart. [Start from a recipe](#recipes) says what's in it.",
              ],
            ],
          },
        },
        "The Prompt tab of a live demo shows the same text, so you can read it before you paste it.",
      ],
    },
    {
      id: "markdown",
      title: "Read a page as Markdown",
      body: [
        "Add `.md` to the address of a component or a guide. You get the same page as plain text, with no menus around it.",
        { code: twin, lang: "bash" },
        "A component's Markdown has its import line, its examples and a table of its props. The introduction is at `/docs.md` and the recipes are at `/recipes.md`.",
        "An agent that asks for `text/markdown` in its `Accept` header gets the Markdown from the normal address too.",
      ],
    },
    {
      id: "whole-site",
      title: "Read the whole site",
      body: [
        "3 files cover everything. An agent can fetch them, and so can a script.",
        {
          table: {
            head: ["File", "What's in it"],
            rows: [
              [
                "[llms.txt](/llms.txt)",
                "It has one line per page, with a link to its Markdown. Start an agent here.",
              ],
              [
                "[llms-full.txt](/llms-full.txt)",
                "It holds the guides, the recipes, the design rules and the components in one file. It's close to 1 MB, so have the agent search it. It's too long to paste into a chat.",
              ],
              [
                "[registry.json](/registry.json)",
                "It has the components as data, with their import paths, links and props.",
              ],
            ],
          },
        },
      ],
    },
    {
      id: "mcp",
      title: "Add the MCP server",
      body: [
        "In Claude Code, one line adds it. The agent can then list the components, search them, read a component's page and read the design rules.",
        { code: mcpInstall, lang: "bash" },
        "Another agent can use it too, if it takes a server over HTTP. The address is `https://ui.heyramzi.com/mcp` and it needs no key. The server knows the components and the [design rules](/design.md), so send an agent to `llms.txt` for the guides and the recipes.",
      ],
    },
    {
      id: "project-rules",
      title: "Tell your project about it",
      body: [
        "An agent that doesn't know about the kit writes its own button. A few lines in the file it reads first stop that. Most agents read `AGENTS.md`, and Claude Code reads `CLAUDE.md`.",
        { code: rules, lang: "markdown", title: "AGENTS.md" },
      ],
    },
    {
      id: "recipes",
      title: "Start from a recipe",
      body: [
        "A [recipe](/recipes) is a finished chart with a prompt written for an agent. It has the full code, when to use the chart, and a few rules. One rule says to swap in your own data. Another says to restyle a chart you already have, so you don't end up with 2.",
        "Pick a recipe, choose a look if it has several, and press Copy prompt.",
      ],
    },
  ],
} satisfies Guide;
