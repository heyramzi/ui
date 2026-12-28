/** Fields, and the controls that read letters as a search through their own options. */
const TYPING =
  'input:not([type="checkbox"], [type="radio"], [type="range"], [type="button"]), textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"], [role="combobox"], [aria-haspopup="listbox"], [role="listbox"], [role="menu"]';

/** The letter pressed as a shortcut, or null when the key belongs to something else. */
export function shortcutOf(event: KeyboardEvent): string | null {
  if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return null;
  // No `instanceof`: an event from the frame carries the frame's own Element class.
  const target = event.target as Element | null;
  if (target?.closest?.(TYPING)) return null;
  return event.key.length === 1 ? event.key.toLowerCase() : null;
}
