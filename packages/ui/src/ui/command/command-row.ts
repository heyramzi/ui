/**
 * The one row a palette is built from, whether it runs a command or follows a link.
 *
 * WHY a wash plus an inset hairline: a tint alone is a two-percent step on the dark surface, too faint to
 * find the row the arrow keys are on. High contrast mode drops both, so there the row takes the
 * system's own highlight, and shadcn's `outline-hidden` goes: it boxed every row.
 */
export const commandRowClass =
  "drop:outline-hidden drop:data-selected:**:[svg]:text-foreground drop:in-data-[slot=dialog-content]:rounded-lg! min-h-8 any-pointer-coarse:min-h-11 gap-2.5 rounded-lg px-2.5 text-(length:--text-control) active:translate-y-px data-selected:bg-foreground/6 data-selected:ring-1 data-selected:ring-foreground/10 data-selected:ring-inset data-selected:*:[svg]:text-foreground forced-colors:data-selected:forced-color-adjust-none forced-colors:data-selected:bg-[Highlight] forced-colors:data-selected:text-[HighlightText] forced-colors:data-selected:*:text-[HighlightText]!";
