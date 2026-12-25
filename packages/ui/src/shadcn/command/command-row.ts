/**
 * The one row a palette is built from, whether it runs a command or follows a link.
 *
 * WHY a wash plus an inset hairline: a tint alone is a two-percent step on the dark surface, too faint to
 * find the row the arrow keys are on.
 */
export const commandRowClass =
  "group/command-item relative flex min-h-8 cursor-default items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-(length:--text-control) outline-hidden select-none active:translate-y-px data-selected:bg-foreground/6 data-selected:text-foreground data-selected:ring-1 data-selected:ring-foreground/10 data-selected:ring-inset data-selected:*:[svg]:text-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";
