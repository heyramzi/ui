import { tv, type VariantProps } from "tailwind-variants";

/**
 * The one row, label and panel a menu is built from: DropdownMenu, ContextMenu and any panel that
 * opens at the pointer with no trigger to hang a `Root` on, such as the diagram canvas's.
 *
 * WHY both `hover:` and `focus:`: bits-ui moves focus with the keyboard and the pointer, while a
 * hand-rolled panel has only the pointer. A row looks the same either way.
 */
export const menuItemClass = tv({
  base: "relative flex cursor-default items-center gap-1.5 rounded-lg px-1.5 py-1 text-sm outline-hidden select-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50",
  variants: {
    variant: {
      default:
        "hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground focus:**:text-accent-foreground",
      destructive:
        "text-destructive-ink *:[svg]:text-destructive hover:bg-destructive/10 focus:bg-destructive/10 focus:text-destructive-ink dark:hover:bg-destructive/20 dark:focus:bg-destructive/20",
    },
    /** A row in a set where a sibling carries a leading mark. */
    inset: { true: "pl-7", false: "" },
    /** A checkbox or radio row, with room for its tick at the end. */
    check: { true: "pr-8", false: "" },
    /** A row that opens a submenu stays lit while it's open. */
    opens: { true: "data-open:bg-accent data-open:text-accent-foreground", false: "" },
    /** Panels that fill their width: a canvas menu, a picker column. */
    block: { true: "w-full", false: "" },
  },
  defaultVariants: { variant: "default", inset: false, check: false, opens: false, block: false },
});

export type MenuItemVariant = VariantProps<typeof menuItemClass>["variant"];

/** The quiet line over a group of rows. */
export const menuLabelClass =
  "px-1.5 py-1 text-xs font-medium text-muted-foreground data-inset:pl-7";

/** A group's heading, a step louder than a label. */
export const menuHeadingClass = "px-1.5 py-1.5 text-sm font-medium data-inset:pl-7";

/** The surface rows sit on: 14px around 10px rows inside a 4px inset, so the corners run concentric. */
export const menuPanelClass =
  "t-dropdown z-50 max-h-[var(--bits-floating-available-height,100svh)] overflow-x-hidden overflow-y-auto overscroll-contain rounded-xl bg-popover p-1 text-popover-foreground shadow-edge-raised outline-none data-closed:overflow-hidden";

/** Where a ticked row draws its mark. */
export const menuMarkClass = "pointer-events-none absolute right-2 flex items-center justify-center";
