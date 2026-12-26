import { type VariantProps, tv } from "tailwind-variants";
import { cn } from "#src/lib/utils.js";
import { badgeVariants as rawVariants } from "#src/shadcn/badge/index.js";
import { FOCUS_RING } from "#src/ui/focus-ring.js";

/** What we change on shadcn's badge, for the wrapper to pass it. `cn` merges, so `tv` doesn't. */
export const badgeChanges = tv(
  {
    // The chip radius, because DESIGN.md keeps `rounded-full` for `StatusBadge`. Tabular
    // figures so a count that ticks doesn't shift.
    base: [
      FOCUS_RING,
      "rounded-sm max-w-full tabular-nums transition-[background-color,border-color,color] duration-[var(--duration-quick)] ease-[var(--ease-smooth-out)]",
    ],
    variants: {
      // Three weights a label can carry: filled, tinted, outlined. Severity is the
      // `tone` prop, which reads `TONE_CLASS`, not a variant.
      variant: {
        default: "",
        // A foreground wash: `bg-secondary` is L 0.94 and the canvas 0.945, so on the page the
        // badge lost its fill.
        secondary: "bg-foreground/8 [a]:hover:bg-foreground/14",
        outline: "drop:[a]:hover:text-muted-foreground [a]:hover:bg-foreground/6",
        // For a consumer that wants one "this is wrong" badge without a tone prop.
        destructive: "drop:dark:bg-destructive/20 text-destructive-ink",
      },
      size: {
        sm: "drop:py-0.5 h-4 gap-0.5 px-1.5 text-2xs has-data-[icon=inline-end]:pr-1 has-data-[icon=inline-start]:pl-1",
        default: "",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
  { twMerge: false },
);

export const badgeVariants = (props?: Parameters<typeof badgeChanges>[0]) =>
  cn(rawVariants({ variant: props?.variant }), badgeChanges(props));

export type BadgeVariant = VariantProps<typeof badgeChanges>["variant"];
export type BadgeSize = VariantProps<typeof badgeChanges>["size"];
