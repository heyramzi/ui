import { type VariantProps, tv } from "tailwind-variants";
import { cn } from "#src/lib/utils.js";
import { toggleVariants as rawVariants } from "#src/shadcn/toggle/index.js";
import { FOCUS_RING } from "#src/ui/focus-ring.js";

/** What we change on shadcn's toggle, for the wrapper to pass it. `cn` merges, so `tv` doesn't. */
export const toggleChanges = tv(
  {
    // `t-press` moves the key and names what fades. On is `data-[state=on]`, which a group's
    // item has too, so shadcn's `aria-pressed` goes. Its fill is a variable: hover deepens ours,
    // and a caller's own `data-[state=on]:bg-*` still wins.
    base: [
      FOCUS_RING,
      "drop:focus-visible:border-ring drop:aria-pressed:bg-muted drop:transition-[color,box-shadow]",
      "t-press gap-1.5 rounded-lg select-none hover:bg-foreground/6 data-[state=on]:text-foreground",
      "data-[state=on]:bg-(--on-fill) [--on-fill:color-mix(in_oklab,var(--color-foreground)_10%,transparent)] hover:[--on-fill:color-mix(in_oklab,var(--color-foreground)_14%,transparent)]",
      // High contrast mode drops the fill, so on looked off. There it takes the system's selection.
      "forced-colors:data-[state=on]:forced-color-adjust-none forced-colors:data-[state=on]:bg-[Highlight]! forced-colors:data-[state=on]:text-[HighlightText]! forced-colors:data-[state=on]:focus-visible:outline-[CanvasText]!",
      "relative after:absolute after:top-1/2 after:left-1/2 after:h-[max(100%,2rem)] after:w-[max(100%,2rem)] after:-translate-x-1/2 after:-translate-y-1/2 any-pointer-coarse:after:h-[max(100%,2.75rem)] any-pointer-coarse:after:w-[max(100%,2.75rem)]",
    ],
    variants: {
      // Button's ghost and outline. On is always a step past hover, or switching off under the
      // pointer shows nothing.
      variant: {
        default: "",
        outline:
          "drop:shadow-xs border-border bg-card bg-clip-padding hover:bg-muted hover:border-foreground/15 data-[state=on]:border-(--on-border) [--on-border:color-mix(in_oklab,var(--color-foreground)_15%,transparent)] dark:[--on-border:var(--color-input)] dark:[--on-fill:color-mix(in_oklab,var(--color-foreground)_25%,transparent)] dark:hover:[--on-fill:color-mix(in_oklab,var(--color-foreground)_30%,transparent)] shadow-btn active:shadow-none dark:not-data-[state=on]:border-input dark:not-data-[state=on]:bg-input/30 dark:not-data-[state=on]:hover:bg-input/50",
      },
      size: {
        // Same steps as Button: sm 28, default 32, lg 36, and 40, 44, 44 under a thumb.
        default: "h-(--control-height) min-w-(--control-height) px-2 any-pointer-coarse:px-3.5",
        sm: "h-7 min-w-7 gap-1 px-1.5 text-(length:--text-control) [&_svg:not([class*='size-'])]:size-3.5 any-pointer-coarse:h-10 any-pointer-coarse:min-w-10 any-pointer-coarse:px-3",
        lg: "h-9 min-w-9 px-2.5 any-pointer-coarse:h-11 any-pointer-coarse:min-w-11 any-pointer-coarse:px-3.5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
  { twMerge: false },
);

export const toggleVariants = (props?: Parameters<typeof toggleChanges>[0]) =>
  cn(rawVariants({ variant: props?.variant, size: props?.size }), toggleChanges(props));

export type ToggleVariants = VariantProps<typeof toggleChanges>;
export type ToggleVariant = ToggleVariants["variant"];
export type ToggleSize = ToggleVariants["size"];
