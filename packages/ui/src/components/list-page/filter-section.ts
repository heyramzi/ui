import { cn } from "#src/lib/utils.js";

/** One row of the popover: an option, a facet, the way back. */
export const filterRowClass =
  "flex min-h-8 items-center gap-2 rounded-lg px-2 text-sm outline-hidden select-none transition-colors duration-quick ease-smooth-out hover:bg-foreground/6 data-highlighted:bg-foreground/6 motion-reduce:transition-none any-pointer-coarse:min-h-11";

// The header for each control group in a toolbar popover, in one place so
// sections can't drift in size or weight.

// `first:` drops the leading header's top padding, since the popover pads itself.
export function filterSectionClass(className?: string): string {
  return cn("px-2 pt-2 pb-1 text-2xs font-medium text-muted-foreground first:pt-1", className);
}
