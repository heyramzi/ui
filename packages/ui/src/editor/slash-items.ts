import type { Editor } from "@tiptap/core";
import { Image, Minus, Table, VideoCamera, type TextT } from "phosphor-svelte";
import type { EditorLabels } from "#src/editor/editor-labels.js";
// The preset type also loads the extensions, whose commands extend `editor.chain()`.
import type { EditorPreset } from "#src/editor/extensions.js";
import { KIND_ICONS, turnInto, type BlockKind } from "#src/editor/turn-into.js";

export type SlashGroupId = "basic" | "lists" | "media" | "advanced";

export type SlashItem = {
  id: string;
  group: SlashGroupId;
  label: string;
  icon: typeof TextT;
  /** What you can type for the same block, printed at the end of its row. */
  mark?: string;
  /** Other words that find it. Nobody sees them, so they stay in English. */
  words: string;
  command: () => void;
};

export type SlashGroup = { id: SlashGroupId; label: string; items: SlashItem[] };

export type SlashOptions = {
  preset: EditorPreset;
  labels: EditorLabels;
  insertImage: () => void;
  insertYoutube: () => void;
};

/** Lowercase with the accents off, so `numerotee` finds "Numérotée". */
const plain = (text: string) => text.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();

/** True when the query starts one of the item's words. */
export function matchesSlash(item: Pick<SlashItem, "label" | "words">, query: string): boolean {
  const words = ` ${plain(item.label)} ${item.words}`;
  return words.includes(` ${plain(query).trim()}`);
}

/** Every slash command for a preset, filtered by the text typed after the `/`, in reading order. */
export function buildSlashItems(editor: Editor, query: string, options: SlashOptions): SlashItem[] {
  const { labels } = options;
  const block = (
    group: SlashGroupId,
    kind: BlockKind,
    mark: string | undefined,
    words: string,
  ): SlashItem => ({
    id: kind,
    group,
    label: labels[kind],
    icon: KIND_ICONS[kind],
    mark,
    words,
    command: () => turnInto(editor, kind),
  });
  const full = options.preset === "full";
  const items: (SlashItem | false)[] = [
    block("basic", "text", undefined, "paragraph plain body"),
    block("basic", "heading1", "#", "h1 title"),
    block("basic", "heading2", "##", "h2 section"),
    block("basic", "heading3", "###", "h3 subsection"),
    block("basic", "quote", ">", "blockquote citation"),
    block("lists", "bulletList", "-", "bullet unordered ul"),
    block("lists", "orderedList", "1.", "ordered ol"),
    full && block("lists", "taskList", "[]", "todo to-do task list checkbox"),
    full && {
      id: "image",
      group: "media",
      label: labels.image,
      icon: Image,
      words: "picture photo",
      command: options.insertImage,
    },
    full && {
      id: "youtube",
      group: "media",
      label: labels.youtube,
      icon: VideoCamera,
      words: "video embed",
      command: options.insertYoutube,
    },
    full && {
      id: "table",
      group: "advanced",
      label: labels.table,
      icon: Table,
      words: "grid rows columns",
      command: () => editor.commands.insertTable({ rows: 3, cols: 3, withHeaderRow: true }),
    },
    block("advanced", "codeBlock", "```", "snippet pre"),
    {
      id: "divider",
      group: "advanced",
      label: labels.divider,
      icon: Minus,
      mark: "---",
      words: "horizontal rule line hr separator",
      command: () => editor.commands.setHorizontalRule(),
    },
  ];
  return items.filter((item) => item !== false).filter((item) => matchesSlash(item, query));
}

/** The items under their headings. A heading with nothing left under it goes. */
export function groupSlashItems(items: SlashItem[], labels: EditorLabels): SlashGroup[] {
  const groups: [SlashGroupId, string][] = [
    ["basic", labels.groupBasic],
    ["lists", labels.groupLists],
    ["media", labels.groupMedia],
    ["advanced", labels.groupAdvanced],
  ];
  return groups
    .map(([id, label]) => ({ id, label, items: items.filter((item) => item.group === id) }))
    .filter((group) => group.items.length > 0);
}
