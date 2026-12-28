import type { EditorState } from "@tiptap/pm/state";

// One character of context, the slash, and a query of up to 20.
export const SLASH_WINDOW = 22;

/**
 * The slash command typed just before the caret, or null when there isn't one. The slash has to
 * start the text or follow whitespace, so `TCP/IP` and `and/or` stay plain text.
 */
export function slashQueryAt(textBefore: string): string | null {
  const match = textBefore.match(/(?:^|\s)\/([\p{L}\p{M}\p{N} ]{0,20})$/u);
  return match ? match[1] : null;
}

/** The slash command at the caret and where its slash sits. None in code, where `/` is a path. */
export function slashAt(state: EditorState): { query: string; from: number } | null {
  const { $from, empty } = state.selection;
  if (!empty || $from.parent.type.spec.code) return null;
  const start = Math.max(0, $from.pos - SLASH_WINDOW);
  const query = slashQueryAt(state.doc.textBetween(start, $from.pos, "\n"));
  return query === null ? null : { query, from: $from.pos - query.length - 1 };
}
