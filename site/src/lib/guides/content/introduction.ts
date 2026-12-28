import { mcpInstall } from "#lib/guides/agent-commands.js";
import { guideHref, guides } from "#lib/guides/index.js";
import type { Guide } from "#lib/guides/types.js";

const agentFiles = `curl https://ui.heyramzi.com/llms.txt
curl https://ui.heyramzi.com/components/tabs.md
curl https://ui.heyramzi.com/registry.json`;

export default {
  sections: [
    {
      id: "guides",
      title: "Guides",
      body: [
        "Start with the installation. The other guides build on it.",
        {
          links: guides
            .filter((guide) => guide.slug)
            .map((guide) => ({
              title: guide.title,
              href: guideHref(guide.slug),
              text: guide.description,
            })),
        },
      ],
    },
    {
      id: "library",
      title: "The library",
      body: [
        "A part's page has a live demo, the import line, its props and its keys.",
        {
          links: [
            {
              title: "Foundations",
              href: "/foundations",
              text: "The colours, a live brand switch, the motion and the icons.",
            },
            {
              title: "Components",
              href: "/components",
              text: "Buttons, fields, menus, dialogs, tables and tabs. Most of them build on shadcn-svelte.",
            },
            {
              title: "Effects",
              href: "/effects",
              text: "Text, light, reveal and pointer effects, for a page that needs one.",
            },
            {
              title: "Charts",
              href: "/charts",
              text: "Area, line, bar, funnel, heatmap, donut and more, plus number cards.",
            },
            {
              title: "Blocks",
              href: "/blocks",
              text: "Whole surfaces: a chat, a task board, a timeline, an editor, slides and a canvas.",
            },
            {
              title: "Recipes",
              href: "/recipes",
              text: "Finished charts for a real question, ready to copy.",
            },
          ],
        },
      ],
    },
    {
      id: "agents",
      title: "Coding agents",
      body: [
        "A coding agent can read these docs too. In Claude Code, add the MCP server. It can then search the parts and read their props.",
        { code: mcpInstall, lang: "bash" },
        "Any other agent can read the same pages as text. Add `.md` to the address of a guide or a component and you get its Markdown.",
        { code: agentFiles, lang: "bash" },
      ],
    },
  ],
} satisfies Guide;
