import { cn } from "#src/lib/utils.js";
import { FIELD } from "#src/ui/field-states.js";

const BOX =
  "flex h-(--control-height) min-w-0 items-center justify-between gap-1.5 border py-1 pr-2 pl-2.5 text-left text-base whitespace-nowrap outline-none md:text-sm";

const STATES =
  "data-placeholder:text-muted-foreground focus-visible:border-ring aria-invalid:border-destructive disabled:cursor-not-allowed disabled:opacity-50";

const ICON =
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&>svg:last-child]:size-3.5 [&>svg:last-child]:text-muted-foreground";

/** Turns over while the popover is open, as Select's does. */
const CARET =
  "[&>svg:last-child]:transition-transform [&>svg:last-child]:duration-[var(--duration-fast)] [&>svg:last-child]:ease-[var(--ease-smooth-out)] data-[state=open]:[&>svg:last-child]:rotate-180 motion-reduce:[&>svg:last-child]:transition-none";

/** Select's box for a Popover trigger, so a combobox and a date picker match the fields beside them.
 * Set `data-placeholder` on the trigger while nothing is picked. `caret: false` keeps the last icon
 * still, for a calendar. */
export const fieldTriggerClass = ({ caret = true }: { caret?: boolean } = {}) =>
  cn(BOX, STATES, ICON, FIELD, caret && CARET);
