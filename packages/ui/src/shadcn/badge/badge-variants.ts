import { type VariantProps, tv } from "tailwind-variants";

export const badgeVariants = tv({
  // The chip radius, not a pill: DESIGN.md keeps `rounded-full` for status and counts,
  // which `StatusBadge` owns. Tabular figures so a count that ticks doesn't shift.
  base: "rounded-sm border border-transparent font-medium tabular-nums [&>svg]:size-3! focus-visible:border-ring focus-visible:shadow-(--ring-focus) aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive group/badge inline-flex w-fit max-w-full shrink-0 items-center justify-center overflow-hidden whitespace-nowrap transition-[background-color,border-color,color] duration-[var(--duration-quick)] ease-[var(--ease-smooth-out)] [&>svg]:pointer-events-none",
  variants: {
    // Three weights a label can carry: filled, tinted, outlined. Severity is the
    // `tone` prop, which reads `TONE_CLASS`, not a variant.
    variant: {
      default: "bg-primary text-primary-foreground [a]:hover:bg-primary/80",
      // A foreground wash, not `bg-secondary`: that grey is L 0.94 and the canvas 0.945, so on
      // the page the badge lost its fill. The wash reads on canvas and card alike.
      secondary: "bg-foreground/8 text-secondary-foreground [a]:hover:bg-foreground/14",
      outline: "border-border text-foreground [a]:hover:bg-foreground/6",
      // For a consumer that wants one "this is wrong" badge without a tone prop.
      destructive: "bg-destructive/10 text-destructive-ink [a]:hover:bg-destructive/20",
    },
    size: {
      sm: "h-4 gap-0.5 px-1.5 text-2xs has-data-[icon=inline-end]:pr-1 has-data-[icon=inline-start]:pl-1",
      default:
        "h-5 gap-1 px-2 py-0.5 text-xs has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "default",
  },
});

export type BadgeVariant = VariantProps<typeof badgeVariants>["variant"];
export type BadgeSize = VariantProps<typeof badgeVariants>["size"];
