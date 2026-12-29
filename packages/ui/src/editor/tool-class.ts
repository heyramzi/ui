/** A tool in either toolbar. High contrast mode drops the fill, so there a pressed one takes the system's own highlight. */
export const TOOL = [
  "text-muted-foreground",
  "aria-pressed:bg-brand/10 aria-pressed:text-brand aria-checked:bg-brand/10 aria-checked:text-brand",
  "forced-colors:aria-pressed:forced-color-adjust-none forced-colors:aria-pressed:bg-[Highlight] forced-colors:aria-pressed:text-[HighlightText]",
  "forced-colors:aria-checked:forced-color-adjust-none forced-colors:aria-checked:bg-[Highlight] forced-colors:aria-checked:text-[HighlightText]",
];
