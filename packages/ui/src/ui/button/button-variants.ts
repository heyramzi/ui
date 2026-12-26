import { type VariantProps, tv } from "tailwind-variants";
import { cn } from "#src/lib/utils.js";
import {
  buttonVariants as rawVariants,
  type ButtonVariant as RawVariant,
} from "#src/shadcn/button/index.js";
import { FOCUS_RING } from "#src/ui/focus-ring.js";

// A foreground wash, not `bg-muted`: muted is L 0.94 and the canvas 0.945, so a
// ghost hover on the page drew nothing. The wash reads on canvas and card alike.
const WASH = "drop:dark:hover:bg-muted/50 hover:bg-foreground/6 aria-expanded:bg-foreground/6";

/** What we change on shadcn's button, for the wrapper to pass it. `cn` merges, so `tv` doesn't. */
export const buttonChanges = tv(
  {
    // `t-press` moves the key and names what fades, so shadcn's own press and `transition-all` go.
    base: [
      FOCUS_RING,
      "drop:focus-visible:border-ring drop:active:not-aria-[haspopup]:translate-y-px drop:in-data-[slot=button-group]:rounded-md drop:bg-clip-padding",
      "drop:transition-all",
      "t-press rounded-lg",
    ],
    variants: {
      // Six roles: fill, outline, ghost, destructive, text for a label that wraps, and
      // dashed for an empty slot.
      variant: {
        // No border above or below: `shadow-key`'s lit edge is inset, so it drew a pixel under
        // the top. The sides stay, so swapping variants keeps the width.
        default:
          "border-y-0 shadow-key hover:bg-primary/90 not-aria-disabled:active:shadow-none [a]:hover:bg-primary/80",
        // `bg-card`, not `bg-background`: the background is the grey canvas now, so an
        // outline button on a white panel read as a grey slab.
        outline:
          "drop:shadow-xs bg-card bg-clip-padding shadow-btn hover:border-foreground/15 not-aria-disabled:active:shadow-none",
        ghost: WASH,
        destructive: "text-destructive-ink",
        // Quiet text that opens an editor or a menu: a ghost that wraps to as many lines as its
        // label needs, aligned left, never a fixed-height square.
        text: WASH,
        // An empty slot the click fills ("add a step"). Nothing else in the set has a dashed edge.
        dashed:
          "drop:dark:hover:bg-muted/50 drop:aria-expanded:bg-muted drop:aria-expanded:text-foreground border-dashed border-border bg-clip-padding text-muted-foreground hover:border-muted-foreground/40 hover:bg-muted/40",
      },
      // Three heights, each authored for a mouse. Under a thumb Apple's floor is 44px, so each
      // grows wherever a coarse pointer exists: any-pointer, see the note in tokens/base.css.

      // WHY sm carries a hit area: 28px is under the 32px desktop floor, so an ::after box keeps it 32px (44 on coarse) without changing its look.
      size: {
        sm: "relative after:absolute after:top-1/2 after:left-1/2 after:h-[max(100%,2rem)] after:w-[max(100%,2rem)] after:-translate-x-1/2 after:-translate-y-1/2 any-pointer-coarse:after:h-[max(100%,2.75rem)] any-pointer-coarse:after:w-[max(100%,2.75rem)] h-7 text-(length:--text-control) [&_svg:not([class*='size-'])]:size-3.5 any-pointer-coarse:h-10 any-pointer-coarse:px-3",
        default: "h-(--control-height) any-pointer-coarse:px-3.5",
        lg: "h-9 px-3 has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5 any-pointer-coarse:h-11 any-pointer-coarse:px-3.5",
      },
      /** A glyph with no label: square at the height its size already sets. */
      icon: { true: "px-0 any-pointer-coarse:px-0", false: "" },
    },
    compoundVariants: [
      // After `size` so its heights lose: a text button is as tall as its lines.
      {
        variant: "text",
        class:
          "h-auto min-h-(--control-height) min-w-0 shrink justify-start py-1 text-left whitespace-normal any-pointer-coarse:h-auto any-pointer-coarse:min-h-11",
      },
      { variant: "text", size: "sm", class: "min-h-7" },
      { size: "sm", icon: true, class: "size-7 any-pointer-coarse:size-10" },
      { size: "default", icon: true, class: "size-8 any-pointer-coarse:size-11" },
      { size: "lg", icon: true, class: "size-9 any-pointer-coarse:size-11" },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
      icon: false,
    },
  },
  { twMerge: false },
);

export type ButtonVariant = VariantProps<typeof buttonChanges>["variant"];
export type ButtonSize = VariantProps<typeof buttonChanges>["size"];

/** The shadcn variant each of ours starts from. It has no text or dashed: both start as a ghost. */
export const rawVariant = (variant: ButtonVariant): RawVariant =>
  variant === "text" || variant === "dashed" ? "ghost" : variant;

export const buttonVariants = (props?: Parameters<typeof buttonChanges>[0]) =>
  cn(rawVariants({ variant: rawVariant(props?.variant), size: props?.size }), buttonChanges(props));
