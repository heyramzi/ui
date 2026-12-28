// markdown-it, not a hand-rolled tokenizer: CommonMark opens underscore
// emphasis only at word boundaries, so `clic_tempo_v2` is never italic. Pure
// string transformer, so it is Workers-safe. Italic serialises as `*`.

import MarkdownIt from "markdown-it";
import type { Token } from "markdown-it";
import { generateBlockId } from "#src/editor/block-id.js";
import { YOUTUBE_ID_RE, parseYoutubeUrl } from "#src/editor/youtube-url.js";

// =========================
// TYPES
// =========================

type TiptapMark = {
  type: string;
  attrs?: Record<string, unknown>;
};

type TiptapNode = {
  type: string;
  attrs?: Record<string, unknown>;
  content?: TiptapNode[];
  marks?: TiptapMark[];
  text?: string;
};

type TiptapDoc = {
  type: "doc";
  content: TiptapNode[];
};

// =========================
// PARSER (markdown -> TipTap)
// =========================

// WHY the default preset: commonmark has no strikethrough (s_open/s_close).
// linkify: false keeps bare URLs as text. breaks: false keeps single newlines soft.
const mdi = new MarkdownIt({ breaks: false, linkify: false });

// Markdown has no underline, so it travels as `<u>`, the one tag read here. A tag with no partner stays text.
mdi.inline.ruler.push("underline", (state, silent) => {
  const tag = /^<(\/?)u>/.exec(state.src.slice(state.pos, state.pos + 4));
  if (!tag) return false;
  const count = (type: string) => state.tokens.filter((tok) => tok.type === type).length;
  const open = count("u_open") > count("u_close");
  const closing = tag[1] === "/";
  if (closing ? !open : open || !state.src.includes("</u>", state.pos)) return false;
  if (!silent) state.push(closing ? "u_close" : "u_open", "u", closing ? -1 : 1);
  state.pos += tag[0].length;
  return true;
});

// An image alone in its paragraph is a block: a `youtube` one when its address is a video's.
function imageTokenToNode(tok: Token): TiptapNode | null {
  if (tok.type !== "image") return null;
  const src = String(tok.attrGet("src") ?? "");
  const parsed = parseYoutubeUrl(src);
  if (!parsed) {
    const attrs = { src, alt: tok.content || null, title: tok.attrGet("title"), id: null };
    return { type: "image", attrs };
  }
  return {
    type: "youtube",
    attrs: { videoId: parsed.videoId, title: tok.content ?? "", start: parsed.start, id: null },
  };
}

export function markdownToTiptap(md: string): TiptapDoc {
  const tokens = mdi.parse(md.trim(), {});
  const blocks = parseTokensToBlocks(tokens);
  return { type: "doc", content: blocks };
}

// Walk the flat token array. markdown-it emits block-level open/close pairs
// at nesting level 0 in the top-level array; inline content is in token.children.
function parseTokensToBlocks(tokens: Token[]): TiptapNode[] {
  const blocks: TiptapNode[] = [];
  let i = 0;
  for (let tok = tokens[i]; tok; tok = tokens[i]) {
    const parse = Object.hasOwn(BLOCK_PARSERS, tok.type) ? BLOCK_PARSERS[tok.type] : null;
    // Unknown or unhandled tokens (html_block, etc.) are skipped.
    if (!parse) {
      i++;
      continue;
    }
    const { node, next } = parse(tokens, i, tok);
    blocks.push(stampId(node));
    i = next;
  }
  return blocks;
}

type Parsed = { node: TiptapNode; next: number };
type BlockParser = (tokens: Token[], i: number, tok: Token) => Parsed;

function inlineChildrenAt(tokens: Token[], i: number): Token[] {
  const inlineTok = tokens[i];
  return inlineTok?.type === "inline" ? (inlineTok.children ?? []) : [];
}

function orderedStart(tok: Token): number {
  const startAttr = tok.attrGet("start");
  return startAttr !== null ? parseInt(String(startAttr), 10) : 1;
}

// open + inline + close, so the next block starts three tokens on.
function parseParagraph(tokens: Token[], i: number): Parsed {
  const children = inlineChildrenAt(tokens, i + 1);
  const [only, ...rest] = children;
  const image = only && !rest.length ? imageTokenToNode(only) : null;
  const node = image ?? {
    type: "paragraph",
    attrs: { id: null },
    content: parseInlineChildren(children),
  };
  return { node, next: i + 3 };
}

function parseHeading(tokens: Token[], i: number, tok: Token): Parsed {
  const level = headingLevel(tok.markup);
  const content = parseInlineChildren(inlineChildrenAt(tokens, i + 1));
  return { node: { type: "heading", attrs: { level, id: null }, content }, next: i + 3 };
}

function parseFence(_tokens: Token[], i: number, tok: Token): Parsed {
  const lang = tok.info.trim() || null;
  const code = tok.content.endsWith("\n") ? tok.content.slice(0, -1) : tok.content;
  const node = {
    type: "codeBlock",
    attrs: { language: lang, id: null },
    content: code ? [{ type: "text", text: code }] : [],
  };
  return { node, next: i + 1 };
}

function parseBlockquote(tokens: Token[], i: number): Parsed {
  const { inner, next } = collectUntilClose(tokens, i + 1, "blockquote");
  const innerBlocks = parseTokensToBlocks(inner).map(stripId);
  const content = innerBlocks.length ? innerBlocks : [{ type: "paragraph", content: [] }];
  // next is the blockquote_close, which is skipped.
  return { node: { type: "blockquote", attrs: { id: null }, content }, next: next + 1 };
}

function parseBulletList(tokens: Token[], i: number): Parsed {
  const { inner, next } = collectUntilClose(tokens, i + 1, "bullet_list");
  const items = parseListItems(inner);
  const tasks = items.map(asTaskItem);
  // Every item has to carry a box, because a checklist holds nothing else.
  const node = tasks.every((task) => task !== null)
    ? { type: "taskList", attrs: { id: null }, content: tasks }
    : { type: "bulletList", attrs: { id: null }, content: items };
  return { node, next: next + 1 };
}

const TASK_BOX = /^\[([ xX])\](?: |$)/;

/** `- [x] text` as a checked item, or null for a plain one. An escaped `\[` is its own text node, so it never matches. */
function asTaskItem(item: TiptapNode): TiptapNode | null {
  const [first, ...rest] = item.content ?? [];
  const [lead, ...after] = first?.content ?? [];
  const box = first?.type === "paragraph" && !lead?.marks ? TASK_BOX.exec(lead?.text ?? "") : null;
  if (!first || !box) return null;
  const text = (lead?.text ?? "").slice(box[0].length);
  const content = text ? [{ type: "text", text }, ...after] : after;
  return {
    type: "taskItem",
    attrs: { checked: box[1] !== " " },
    content: [{ ...first, content }, ...rest],
  };
}

function parseTable(tokens: Token[], i: number): Parsed {
  const { inner, next } = collectUntilClose(tokens, i + 1, "table");
  const rows: TiptapNode[] = [];
  inner.forEach((tok, at) => {
    if (tok.type === "tr_open") rows.push({ type: "tableRow", content: [] });
    if (tok.type !== "th_open" && tok.type !== "td_open") return;
    const content = parseInlineChildren(inlineChildrenAt(inner, at + 1));
    rows.at(-1)?.content?.push({
      type: tok.type === "th_open" ? "tableHeader" : "tableCell",
      content: [{ type: "paragraph", content }],
    });
  });
  return { node: { type: "table", attrs: { id: null }, content: rows }, next: next + 1 };
}

function parseOrderedList(tokens: Token[], i: number, tok: Token): Parsed {
  const start = orderedStart(tok);
  const { inner, next } = collectUntilClose(tokens, i + 1, "ordered_list");
  const node = { type: "orderedList", attrs: { id: null, start }, content: parseListItems(inner) };
  return { node, next: next + 1 };
}

const BLOCK_PARSERS: Record<string, BlockParser> = {
  paragraph_open: parseParagraph,
  heading_open: parseHeading,
  hr: (_tokens, i) => ({ node: { type: "horizontalRule", attrs: { id: null } }, next: i + 1 }),
  fence: parseFence,
  blockquote_open: parseBlockquote,
  bullet_list_open: parseBulletList,
  ordered_list_open: parseOrderedList,
  table_open: parseTable,
};

// Collect tokens between the current position and the matching _close token.
// Returns the inner tokens (excluding open/close) and the index of the close token.
function collectUntilClose(
  tokens: Token[],
  start: number,
  type: string,
): { inner: Token[]; next: number } {
  const openType = `${type}_open`;
  const closeType = `${type}_close`;
  let depth = 1;

  for (let i = start; i < tokens.length; i++) {
    const type = tokens[i]?.type;
    if (type === openType) depth++;
    else if (type === closeType) {
      depth--;
      if (depth === 0) {
        return { inner: tokens.slice(start, i), next: i };
      }
    }
  }

  // Unclosed block: return everything remaining.
  return { inner: tokens.slice(start), next: tokens.length };
}

// Parse list_item_open ... list_item_close pairs into listItem nodes.
function parseListItems(tokens: Token[]): TiptapNode[] {
  const items: TiptapNode[] = [];
  let i = 0;

  for (let tok = tokens[i]; tok; tok = tokens[i]) {
    if (tok.type === "list_item_open") {
      const { inner, next } = collectUntilClose(tokens, i + 1, "list_item");
      items.push(parseListItemContent(inner));
      i = next + 1;
    } else {
      i++;
    }
  }

  return items;
}

// Turn a list_item's inner tokens (paragraphs and nested lists) into a listItem.
// WHY: nested nodes get no ids; only top-level blocks do.
function parseListItemContent(tokens: Token[]): TiptapNode {
  const content: TiptapNode[] = [];
  let i = 0;

  for (let tok = tokens[i]; tok; tok = tokens[i]) {
    if (tok.type === "paragraph_open") {
      content.push({
        type: "paragraph",
        content: parseInlineChildren(inlineChildrenAt(tokens, i + 1)),
      });
      i += 3;
    } else if (tok.type === "bullet_list_open" || tok.type === "ordered_list_open") {
      const parse = tok.type === "bullet_list_open" ? parseBulletList : parseOrderedList;
      const { node, next } = parse(tokens, i, tok);
      content.push(stripId(node));
      i = next;
    } else {
      i++;
    }
  }

  if (!content.length) {
    content.push({ type: "paragraph", content: [] });
  }

  return { type: "listItem", content };
}

// Parse inline token children (flat array from mdi.parse → inline token → children).
// Maintains a mark stack to accumulate active marks for each text token.
function parseInlineChildren(tokens: Token[]): TiptapNode[] {
  const nodes: TiptapNode[] = [];
  const markStack: TiptapMark[] = [];
  for (const tok of tokens) {
    const handle = Object.hasOwn(INLINE_HANDLERS, tok.type) ? INLINE_HANDLERS[tok.type] : null;
    // An image inside a sentence is dropped: the editor holds images as blocks.
    const node = handle?.(tok, markStack);
    if (node) nodes.push(node);
  }
  return nodes;
}

// Either returns a node to emit, or changes the mark stack and returns nothing.
type InlineHandler = (tok: Token, markStack: TiptapMark[]) => TiptapNode | void;

function textNode(tok: Token, markStack: TiptapMark[]): TiptapNode | void {
  if (!tok.content) return;
  const marks = markStack.length ? [...markStack] : undefined;
  return { type: "text", text: tok.content, ...(marks ? { marks } : {}) };
}

const openMark =
  (type: string): InlineHandler =>
  (_tok, markStack) => {
    markStack.push({ type });
  };

const closeMark =
  (type: string): InlineHandler =>
  (_tok, markStack) => {
    removeLastMark(markStack, type);
  };

function openLink(tok: Token, markStack: TiptapMark[]): void {
  const href = tok.attrGet("href") ?? "";
  const title = tok.attrGet("title");
  markStack.push({
    type: "link",
    attrs: { href, target: null, rel: null, ...(title ? { title } : {}) },
  });
}

const INLINE_HANDLERS: Record<string, InlineHandler> = {
  text: textNode,
  text_special: textNode,
  // WHY: a softbreak is a newline inside a paragraph, so it reads as a space.
  softbreak: () => ({ type: "text", text: " " }),
  hardbreak: () => ({ type: "hardBreak" }),
  code_inline: (tok, markStack) => ({
    type: "text",
    text: tok.content,
    marks: [...markStack, { type: "code" }],
  }),
  strong_open: openMark("bold"),
  strong_close: closeMark("bold"),
  em_open: openMark("italic"),
  em_close: closeMark("italic"),
  s_open: openMark("strike"),
  s_close: closeMark("strike"),
  u_open: openMark("underline"),
  u_close: closeMark("underline"),
  link_open: openLink,
  link_close: closeMark("link"),
};

function removeLastMark(stack: TiptapMark[], type: string): void {
  const i = stack.findLastIndex((mark) => mark.type === type);
  if (i >= 0) stack.splice(i, 1);
}

function headingLevel(markup: string): number {
  const n = markup.length;
  return Math.min(Math.max(n, 1), 6);
}

function stampId(node: TiptapNode): TiptapNode {
  return { ...node, attrs: { ...node.attrs, id: generateBlockId() } };
}

// WHY: Nested blocks (inside blockquote, list items) must not carry top-level IDs.
// The ID stamping contract: only direct children of "doc" get an id attribute.
function stripId(node: TiptapNode): TiptapNode {
  if (!node.attrs || !("id" in node.attrs)) return node;
  const { id: _id, ...rest } = node.attrs;
  if (Object.keys(rest).length > 0) return { ...node, attrs: rest };
  const { attrs: _attrs, ...bare } = node;
  return bare;
}

// =========================
// SERIALIZER (TipTap -> markdown)
// =========================

export function tiptapToMarkdown(doc: unknown): string {
  const d = doc as TiptapDoc;
  if (!d || d.type !== "doc" || !Array.isArray(d.content)) return "";
  return d.content.map(nodeToMd).filter(Boolean).join("\n\n");
}

type MdWriter = (node: TiptapNode) => string;

function numAttr(node: TiptapNode, key: string): number | undefined {
  const value = node.attrs?.[key];
  return typeof value === "number" ? value : undefined;
}

function strAttr(node: TiptapNode, key: string): string | undefined {
  const value = node.attrs?.[key];
  return typeof value === "string" ? value : undefined;
}

function childrenToMd(node: TiptapNode): string {
  return (node.content ?? []).map(nodeToMd).filter(Boolean).join("\n\n");
}

function headingToMd(node: TiptapNode): string {
  const level = numAttr(node, "level") ?? 1;
  const prefix = "#".repeat(Math.min(Math.max(level, 1), 6));
  return `${prefix} ${inlineToMd(node.content ?? [])}`;
}

function orderedListToMd(node: TiptapNode): string {
  const start = numAttr(node, "start") ?? 1;
  return (node.content ?? []).map((item, i) => listItemToMd(item, `${start + i}.`)).join("\n");
}

function blockquoteToMd(node: TiptapNode): string {
  return childrenToMd(node)
    .split("\n")
    .map((line) => `> ${line}`)
    .join("\n");
}

function codeBlockToMd(node: TiptapNode): string {
  const lang = strAttr(node, "language") ?? "";
  return `\`\`\`${lang}\n${extractPlainText(node.content ?? [])}\n\`\`\``;
}

// WHY: the contract's markdown form is an image alone in its paragraph, so this
// writes back `![title](watch-url)`.
function youtubeToMd(node: TiptapNode): string {
  const videoId = strAttr(node, "videoId") ?? "";
  if (!YOUTUBE_ID_RE.test(videoId)) return "";
  const title = strAttr(node, "title") ?? "";
  const rawStart = numAttr(node, "start") ?? 0;
  const start = rawStart > 0 ? rawStart : 0;
  const url = `https://www.youtube.com/watch?v=${videoId}${start ? `&t=${start}` : ""}`;
  return `![${escapeMdText(title)}](${url})`;
}

function imageToMd(node: TiptapNode): string {
  const src = strAttr(node, "src");
  if (!src) return "";
  const title = strAttr(node, "title");
  const address = /[\s()<>]/.test(src) ? `<${src.replace(/[<>\n]/g, encodeURIComponent)}>` : src;
  const caption = title ? ` "${title.replace(/["\\]/g, "\\$&")}"` : "";
  return `![${escapeMdText(strAttr(node, "alt") ?? "")}](${address}${caption})`;
}

const dropped: MdWriter = () => "";

function taskBullet(item: TiptapNode): string {
  return item.attrs?.checked === true ? "- [x]" : "- [ ]";
}

// GFM pipe table. The first row is the header; a cell holds its paragraphs on one line.
function tableToMd(node: TiptapNode): string {
  const rows = (node.content ?? []).map((row) =>
    (row.content ?? []).map((cell) =>
      (cell.content ?? [])
        .map((block) => inlineToMd(block.content ?? []))
        .join(" ")
        .replace(/\s*\n/g, " ")
        .replace(/\|/g, "\\|"),
    ),
  );
  const [header, ...body] = rows;
  if (!header) return "";
  const width = Math.max(...rows.map((row) => row.length));
  const line = (cells: string[]) =>
    `| ${Array.from({ length: width }, (_, i) => cells[i] ?? "").join(" | ")} |`;
  const rule = `| ${Array.from({ length: width }, () => "---").join(" | ")} |`;
  return [line(header), rule, ...body.map(line)].join("\n");
}

const MD_WRITERS: Record<string, MdWriter> = {
  paragraph: (node) => inlineToMd(node.content ?? []),
  heading: headingToMd,
  bulletList: (node) => (node.content ?? []).map((item) => listItemToMd(item, "-")).join("\n"),
  orderedList: orderedListToMd,
  // WHY: a listItem outside a list shouldn't happen, but its content still renders.
  listItem: listItemContentsToMd,
  blockquote: blockquoteToMd,
  codeBlock: codeBlockToMd,
  horizontalRule: () => "---",
  hardBreak: () => "  \n",
  youtube: youtubeToMd,
  taskList: (node) =>
    (node.content ?? []).map((item) => listItemToMd(item, taskBullet(item))).join("\n"),
  taskItem: listItemContentsToMd,
  table: tableToMd,
  image: imageToMd,
  // A CMS block has no Markdown form.
  cmsBlock: dropped,
  tableRow: dropped,
  tableCell: dropped,
  tableHeader: dropped,
  text: (node) => inlineTextToMd(node),
};

function nodeToMd(node: TiptapNode): string {
  const write = Object.hasOwn(MD_WRITERS, node.type) ? MD_WRITERS[node.type] : null;
  return write ? write(node) : childrenToMd(node);
}

/** Every line after the first sits under the item's text, so a nested list is indented once per level. */
function listItemToMd(item: TiptapNode, bullet: string): string {
  const indent = " ".repeat(bullet.startsWith("-") ? 2 : bullet.length + 1);
  const [first, ...rest] = listItemContentsToMd(item).split("\n");
  return [`${bullet} ${first}`, ...rest.map((line) => (line.trim() ? indent + line : line))].join(
    "\n",
  );
}

function listItemContentsToMd(item: TiptapNode): string {
  return (item.content ?? []).map(nodeToMd).join("\n");
}

function inlineToMd(nodes: TiptapNode[]): string {
  return nodes.map((n) => inlineTextToMd(n)).join("");
}

// WHY `*` for italic, never `_`: underscore emphasis has CommonMark word-boundary
// rules, so `_` could break round-trips next to identifiers.
const MARK_WRAPS: Record<string, (text: string) => string> = {
  bold: (text) => `**${text}**`,
  italic: (text) => `*${text}*`,
  strike: (text) => `~~${text}~~`,
  underline: (text) => `<u>${text}</u>`,
};

// A code span keeps its raw text verbatim and replaces whatever was wrapped before it.
function applyMark(text: string, mark: TiptapMark, raw: string): string {
  if (mark.type === "code") return `\`${raw}\``;
  const wrap = Object.hasOwn(MARK_WRAPS, mark.type) ? MARK_WRAPS[mark.type] : null;
  return wrap ? wrap(text) : text;
}

function inlineTextToMd(node: TiptapNode): string {
  if (node.type === "hardBreak") return "  \n";
  if (node.type !== "text") return "";

  // WHY: plain text is escaped so literal *, _, `, [ and \ never read as markup.
  const escaped = escapeMdText(node.text ?? "");
  if (!node.marks?.length) return escaped;

  // WHY: the link wraps outermost to make [text](url), so it goes last.
  const linkMark = node.marks.find((m) => m.type === "link");
  const text = node.marks
    .filter((m) => m.type !== "link")
    // The first mark is the outermost, so it wraps last.
    .reduceRight((acc, mark) => applyMark(acc, mark, node.text ?? ""), escaped);
  if (!linkMark) return text;

  const href = typeof linkMark.attrs?.href === "string" ? linkMark.attrs.href : "";
  // WHY: link text is already escaped and the href never is. A code mark already
  // swapped in its raw text, so text is used as-is.
  return `[${text}](${href})`;
}

// WHY: Escape characters that markdown parsers treat as markup delimiters.
// Only escapes in plain text; code spans and link hrefs handle their own content.
function escapeMdText(text: string): string {
  return (
    text
      // Backslash must be first to avoid double-escaping.
      .replace(/\\/g, "\\\\")
      .replace(/\*/g, "\\*")
      .replace(/_/g, "\\_")
      .replace(/`/g, "\\`")
      .replace(/\[/g, "\\[")
      .replace(/<(?=\/?u>)/g, "\\<")
  );
}

function extractPlainText(nodes: TiptapNode[]): string {
  return nodes
    .map((n) => {
      if (n.type === "text") return n.text ?? "";
      if (n.type === "hardBreak") return "\n";
      return extractPlainText(n.content ?? []);
    })
    .join("");
}
