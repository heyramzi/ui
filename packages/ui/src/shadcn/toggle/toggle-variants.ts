import { type VariantProps, tv } from "tailwind-variants";

export const toggleVariants = tv({
  base: "t-press relative after:absolute after:top-1/2 after:left-1/2 after:h-[max(100%,2rem)] after:w-[max(100%,2rem)] after:-translate-x-1/2 after:-translate-y-1/2 any-pointer-coarse:after:h-[max(100%,2.75rem)] any-pointer-coarse:after:w-[max(100%,2.75rem)] hover:bg-foreground/6 hover:text-foreground data-[state=on]:bg-foreground/10 data-[state=on]:text-foreground focus-visible:shadow-(--ring-focus) aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive inline-flex items-center justify-center gap-1.5 rounded-lg text-sm font-medium whitespace-nowrap outline-none select-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  variants: {
    // Button's ghost and outline. On is always a step past hover, or switching off under the
    // pointer shows nothing. Dark sets a variable, so a caller's own `data-[state=on]:bg-*` still wins.
    variant: {
      default: "bg-transparent",
      outline:
        "border-border bg-card bg-clip-padding hover:bg-muted hover:border-foreground/15 data-[state=on]:border-(--on-border) data-[state=on]:bg-(--on-fill) [--on-border:color-mix(in_oklab,var(--color-foreground)_15%,transparent)] [--on-fill:color-mix(in_oklab,var(--color-foreground)_10%,transparent)] dark:[--on-border:var(--color-input)] dark:[--on-fill:color-mix(in_oklab,var(--color-foreground)_25%,transparent)] border shadow-btn active:shadow-none dark:not-data-[state=on]:border-input dark:not-data-[state=on]:bg-input/30 dark:not-data-[state=on]:hover:bg-input/50",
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
});

export type ToggleVariant = VariantProps<typeof toggleVariants>["variant"];
export type ToggleSize = VariantProps<typeof toggleVariants>["size"];
export type ToggleVariants = VariantProps<typeof toggleVariants>;
