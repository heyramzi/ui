/** True when a key press belongs to a field, so a shortcut leaves it alone. */
export function isTyping(event: KeyboardEvent): boolean {
  const el = event.target instanceof HTMLElement ? event.target : null;
  if (!el) return false;
  return el.isContentEditable || el.closest("input, textarea, select, [contenteditable]") !== null;
}
