import { guideHref, inline } from "#lib/guides/index.js";
import type { Block, Guide, GuideCard } from "#lib/guides/types.js";
import { SITE, twinOf } from "#lib/twin.js";

/** A fenced block whose fence outlasts any backtick run inside the code. */
export function fence(lang: string, code: string): string {
  const longest = Math.max(2, ...[...code.matchAll(/`+/g)].map((m) => m[0].length));
  const ticks = "`".repeat(longest + 1);
  return `${ticks}${lang}\n${code.trim()}\n${ticks}`;
}

/** A table cell: one line, with its pipes escaped. */
export const cell = (text: string) => text.replaceAll("|", "\\|").replace(/\s*\n\s*/g, " ");

/** A link inside the site as a full address, to the target's own Markdown where it has some. */
function address(href: string): string {
  if (!href.startsWith("/")) return href;
  const twin = twinOf(href.split("#")[0]);
  return SITE + (twin ?? href);
}

const text = (source: string) =>
  inline(source)
    .map((part) => {
      if (part.code) return `\`${part.text}\``;
      return part.href ? `[${part.text}](${address(part.href)})` : part.text;
    })
    .join("");

const row = (cells: string[]) => `| ${cells.map(cell).join(" | ")} |`;
const table = (head: string[], rows: string[][]) =>
  [row(head), row(head.map(() => "---")), ...rows.map(row)].join("\n");

function blockMarkdown(block: Block): string {
  if (typeof block === "string") return text(block);
  if ("list" in block) return block.list.map((item) => `- ${text(item)}`).join("\n");
  if ("code" in block) {
    const code = fence(block.lang, block.code);
    return block.title ? `\`${block.title}\`:\n\n${code}` : code;
  }
  if ("demo" in block) return `${block.demo.title}:\n\n${fence("svelte", block.demo.source)}`;
  if ("install" in block) return fence("bash", `pnpm add ${block.install}`);
  if ("keys" in block)
    return table(
      ["Key", "Does"],
      block.keys.map((entry) => [entry.keys.map((key) => `\`${key}\``).join(", "), entry.does]),
    );
  if ("table" in block)
    return table(
      block.table.head,
      block.table.rows.map((cells) => cells.map(text)),
    );
  return block.links
    .map((link) => `- [${link.title}](${address(link.href)}): ${text(link.text)}`)
    .join("\n");
}

/** A guide's Markdown twin, from the same words its page shows. */
export function guideMarkdown({ card, guide }: { card: GuideCard; guide: Guide }): string {
  const parts = [
    `# ${card.title}`,
    card.description,
    `You can read this page at ${SITE}${guideHref(card.slug)}.`,
  ];
  for (const section of guide.sections)
    parts.push(`## ${section.title}`, ...section.body.map(blockMarkdown));
  return parts.join("\n\n") + "\n";
}
