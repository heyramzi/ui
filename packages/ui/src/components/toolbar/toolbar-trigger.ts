import { cn } from "#src/lib/utils.js";

type ToolbarTriggerOpts = {
  active?: boolean;
  className?: string;
};

// The trigger class for every toolbar control. Coarse pointers get a taller
// box at the same type size, since the chip is too small for a thumb.

// One fixed height, matching the `sm` button and the segmented track. A second
// size put a 24px filter beside 28px controls on the calendar (14 Oct 2026).
export function toolbarTriggerClass({
  active = false,
  className,
}: ToolbarTriggerOpts = {}): string {
  return cn(
    // The outline button's edge: a real border plus the resting shadow. A `ring-1` hairline
    // shares box-shadow with `shadow-btn` and drew a broken edge beside Display (26 Oct 2026).
    "t-press inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-clip-padding font-medium shadow-btn transition-[background-color,border-color,color] duration-quick ease-smooth-out hover:border-foreground/15 aria-expanded:border-foreground/15",
    // In dark, the outline Button's own edge: `border` alone is a step under it, and a menu's
    // trigger all but vanished beside one. 15% of the text colour is darker than its fill there.
    "dark:border-input dark:hover:border-input dark:aria-expanded:border-input",
    // The type size of a small Button, a small field and a segment. `length:` stops tailwind-merge
    // reading `text-control` as a colour.
    "h-7 px-2.5 text-(length:--text-control) any-pointer-coarse:h-11 any-pointer-coarse:px-3",
    // As a utility, since `shadow-btn` covers the base-layer ring.
    "focus-visible:shadow-(--ring-focus)",
    // Active is a selected state, so it may tint; the tint reads off the foreground and
    // shows on the canvas, where bg-muted vanished. High contrast mode drops it, so there
    // it takes the system's highlight, as a Toggle does.
    active
      ? "bg-foreground/6 text-foreground dark:bg-foreground/20 forced-colors:forced-color-adjust-none forced-colors:border-[Highlight] forced-colors:bg-[Highlight]! forced-colors:text-[HighlightText]! forced-colors:**:bg-transparent! forced-colors:**:text-[HighlightText]! forced-colors:focus-visible:outline-offset-2 forced-colors:focus-visible:outline-[CanvasText]!"
      : "bg-card text-muted-foreground hover:bg-foreground/3 hover:text-foreground aria-expanded:bg-foreground/3 aria-expanded:text-foreground dark:bg-input/30 dark:hover:bg-input/50 dark:aria-expanded:bg-input/50",
    className,
  );
}
