/** What the block menu does to one top-level block, as transactions. */
import type { Node as ProseMirrorNode } from "@tiptap/pm/model";
import { Selection, TextSelection, type EditorState, type Transaction } from "@tiptap/pm/state";
import type { BlockKind } from "#src/editor/turn-into.js";

export type Block = { index: number; pos: number; node: ProseMirrorNode };

/** The top-level block at `index`, with the position it starts at. Null when there is none. */
export function blockAt(doc: ProseMirrorNode, index: number): Block | null {
  if (index < 0 || index >= doc.childCount) return null;
  let pos = 0;
  for (let i = 0; i < index; i++) pos += doc.child(i).nodeSize;
  return { index, pos, node: doc.child(index) };
}

/** The top-level block that holds the caret. */
export function blockIndex(state: EditorState): number {
  return Math.min(state.selection.$from.index(0), state.doc.childCount - 1);
}

/** A block's kind, or null for one that can't turn into anything: an image, a table, a divider. */
export function blockKind(node: ProseMirrorNode): BlockKind | null {
  switch (node.type.name) {
    case "paragraph":
      return "text";
    case "heading":
      return `heading${node.attrs.level as 1 | 2 | 3 | 4}`;
    case "blockquote":
      return "quote";
    case "bulletList":
    case "orderedList":
    case "taskList":
    case "codeBlock":
      return node.type.name;
    default:
      return null;
  }
}

/** Puts the caret at the start of a block, or selects it when it holds no text. */
function caretIn(tr: Transaction, pos: number): Transaction {
  return tr.setSelection(Selection.near(tr.doc.resolve(pos), 1)).scrollIntoView();
}

/** Selects all the text of a block, which is what turning it into something else works on. */
export function selectBlock(state: EditorState, index: number): Transaction | null {
  const block = blockAt(state.doc, index);
  if (!block) return null;
  const start = state.doc.resolve(block.pos);
  const end = state.doc.resolve(block.pos + block.node.nodeSize);
  return state.tr.setSelection(
    TextSelection.between(Selection.near(start, 1).$from, Selection.near(end, -1).$to),
  );
}

/** A copy right under the block, with the caret in it. The copy gets its own block id. */
export function duplicateBlock(state: EditorState, index: number): Transaction {
  const { tr } = state;
  const block = blockAt(state.doc, index);
  if (!block) return tr;
  const { node, pos } = block;
  const attrs = "id" in node.attrs ? { ...node.attrs, id: null } : node.attrs;
  const end = pos + node.nodeSize;
  return caretIn(tr.insert(end, node.type.create(attrs, node.content, node.marks)), end);
}

/** Takes the block out. The last one leaves an empty line, since a document can't be empty. */
export function deleteBlock(state: EditorState, index: number): Transaction {
  const { tr } = state;
  const block = blockAt(state.doc, index);
  if (!block) return tr;
  const end = block.pos + block.node.nodeSize;
  if (state.doc.childCount === 1) {
    return caretIn(tr.replaceWith(block.pos, end, state.schema.nodes.paragraph.create()), 0);
  }
  tr.delete(block.pos, end);
  return caretIn(tr, Math.min(block.pos, tr.doc.content.size));
}

/** The caret on an empty line under the block, or in the block itself when it's an empty line. */
export function addBelow(state: EditorState, index: number): Transaction {
  const { tr } = state;
  const block = blockAt(state.doc, index);
  if (!block) return tr;
  const { node, pos } = block;
  if (node.type.name === "paragraph" && node.content.size === 0) return caretIn(tr, pos);
  const end = pos + node.nodeSize;
  return caretIn(tr.insert(end, state.schema.nodes.paragraph.create()), end);
}
