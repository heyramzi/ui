/**
 * High contrast mode. shadcn's `outline-hidden` boxed every row and label, and the current row lost
 * its fill, so it looked like the rest. Now only the focused one has an outline.
 */
export const CONTRAST =
  "forced-colors:not-focus-visible:outline-none forced-colors:focus-visible:-outline-offset-2";

/** The current row takes the system's own highlight. */
export const CONTRAST_ROW = `${CONTRAST} forced-colors:data-active:forced-color-adjust-none forced-colors:data-active:bg-[Highlight]! forced-colors:data-active:text-[HighlightText]! forced-colors:data-active:focus-visible:outline-[HighlightText]!`;

/** What sits on top of the current row, beside its button: a count, an action. */
export const CONTRAST_ON_ROW =
  "forced-colors:peer-data-active/menu-button:forced-color-adjust-none forced-colors:peer-data-active/menu-button:text-[HighlightText]! forced-colors:peer-data-active/menu-button:focus-visible:outline-[HighlightText]!";
