/** What a block is, and turning it into something else. The selection toolbar and the block menu share it. */
import type { Editor } from "@tiptap/core";
import type { ResolvedPos } from "@tiptap/pm/model";
// The preset type also loads the extensions, whose commands extend `editor.chain()`.
import type {} from "#src/editor/extensions.js";
import {
  CodeBlock,
  ListBullets,
  ListChecks,
  ListNumbers,
  Quotes,
  TextHFour,
  TextHOne,
  TextHThree,
  TextHTwo,
  TextT,
} from "phosphor-svelte";

export type BlockKind =
  | "text"
  | "heading1"
  | "heading2"
  | "heading3"
  | "heading4"
  | "bulletList"
  | "orderedList"
  | "taskList"
  | "quote"
  | "codeBlock";

export const KIND_ICONS: Record<BlockKind, typeof TextT> = {
  text: TextT,
  heading1: TextHOne,
  heading2: TextHTwo,
  heading3: TextHThree,
  heading4: TextHFour,
  bulletList: ListBullets,
  orderedList: ListNumbers,
  taskList: ListChecks,
  quote: Quotes,
  codeBlock: CodeBlock,
};

const HEADINGS: BlockKind[] = ["heading1", "heading2", "heading3", "heading4"];
const CONTAINERS: Record<string, BlockKind> = {
  bulletList: "bulletList",
  orderedList: "orderedList",
  taskList: "taskList",
  blockquote: "quote",
};

/** The kind of block a position sits in, or null in a block that holds no text, such as an image. */
export function kindAt($pos: ResolvedPos): BlockKind | null {
  const { parent } = $pos;
  if (!parent.isTextblock) return null;
  if (parent.type.name === "heading") return HEADINGS[parent.attrs.level - 1] ?? "text";
  if (parent.type.name === "codeBlock") return "codeBlock";
  for (let depth = $pos.depth - 1; depth > 0; depth--) {
    const kind = CONTAINERS[$pos.node(depth).type.name];
    if (kind) return kind;
  }
  return "text";
}

/** The kinds a menu offers: a fourth heading is read and labelled, never offered. */
export function turnIntoKinds(editor: Editor): BlockKind[] {
  const kinds: BlockKind[] = [
    "text",
    "heading1",
    "heading2",
    "heading3",
    "bulletList",
    "orderedList",
    "taskList",
    "quote",
    "codeBlock",
  ];
  return kinds.filter((kind) => kind !== "taskList" || editor.schema.nodes.taskList);
}

/**
 * Turns the blocks under the selection into `kind`, as one undo step. The blocks go back to plain
 * paragraphs first, so a list becomes a heading and a quote becomes a list without nesting.
 */
export function turnInto(editor: Editor, kind: BlockKind): boolean {
  const { $from, $to } = editor.state.selection;
  if ($from.sameParent($to) && kindAt($from) === kind) return true;
  const chain = editor.chain().clearNodes();
  switch (kind) {
    case "text":
      return chain.run();
    case "heading1":
      return chain.setHeading({ level: 1 }).run();
    case "heading2":
      return chain.setHeading({ level: 2 }).run();
    case "heading3":
      return chain.setHeading({ level: 3 }).run();
    case "heading4":
      return chain.setHeading({ level: 4 }).run();
    case "bulletList":
      return chain.toggleBulletList().run();
    case "orderedList":
      return chain.toggleOrderedList().run();
    case "taskList":
      return chain.toggleTaskList().run();
    case "quote":
      return chain.setBlockquote().run();
    case "codeBlock":
      return chain.setCodeBlock().run();
  }
}
