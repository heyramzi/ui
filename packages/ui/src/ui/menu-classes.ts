import { tv } from "tailwind-variants";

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
        "text-destructive-ink *:[svg]:text-destructive hover:bg-destructive/10 focus:bg-destructive/10 focus:text-destructive-ink dark:hover:bg-destructive/20 dark:focus:bg-destructive/20 focus:[&>[data-slot$=menu-shortcut]]:text-destructive-ink",
    },
    /** A row in a set where a sibling carries a leading mark. */
    inset: { true: "pl-7", false: "" },
    /** A checkbox or radio row, with room for its tick at the end. A new tick fades in, as the fill
     * of a checkbox does. One that's on when the menu opens is simply there. */
    check: {
      true: "pr-8 [&>[data-slot$=item-indicator]]:transition-opacity [&>[data-slot$=item-indicator]]:duration-[var(--duration-quick)] [&>[data-slot$=item-indicator]]:ease-[var(--ease-smooth-out)] aria-[checked=false]:[&>[data-slot$=item-indicator]]:opacity-0",
      false: "",
    },
    /** A row that opens a submenu. */
    opens: { true: "data-open:bg-accent data-open:text-accent-foreground", false: "" },
    /** Panels that fill their width: a canvas menu, a picker column. */
    block: { true: "w-full", false: "" },
  },
  defaultVariants: { variant: "default", inset: false, check: false, opens: false, block: false },
});

/** What a row of shadcn's own takes out before `menuItemClass`, which sets each of these its own way. */
const RAW_ROW =
  "drop:data-inset:pl-8 drop:data-[variant=destructive]:text-destructive drop:data-[variant=destructive]:focus:text-destructive drop:not-data-[variant=destructive]:focus:**:text-accent-foreground drop:focus:*:[svg]:text-accent-foreground";

/** A row, for a wrapper to pass to shadcn's. */
export const menuRow = (options?: Parameters<typeof menuItemClass>[0]) => [
  RAW_ROW,
  menuItemClass(options),
];

/** A row that opens a submenu stays lit while it's open. Its caret is a step smaller than an icon. */
export const menuSubTrigger = (inset?: boolean) => [
  menuRow({ opens: true, inset: Boolean(inset) }),
  "[&>svg:last-child]:size-3.5",
];

/** The quiet line over a group of rows. */
export const menuLabelClass =
  "px-1.5 py-1 text-xs font-medium text-muted-foreground data-inset:pl-7";

/** A group's heading, a step louder than a label. */
export const menuHeadingClass =
  "drop:text-muted-foreground px-1.5 py-1.5 text-sm font-medium data-inset:pl-7";

/** The kit's menu motion, in place of shadcn's keyframes, which can't turn back halfway, and a
 * shadow with its own edge, in place of a ring or a border. */
const RAW_PANEL =
  "drop:data-open:animate-in drop:data-closed:animate-out drop:data-closed:fade-out-0 drop:data-open:fade-in-0 drop:data-closed:zoom-out-95 drop:data-open:zoom-in-95 drop:data-[side=bottom]:slide-in-from-top-2 drop:data-[side=left]:slide-in-from-right-2 drop:data-[side=right]:slide-in-from-left-2 drop:data-[side=top]:slide-in-from-bottom-2 drop:duration-100 drop:origin-(--bits-dropdown-menu-content-transform-origin) drop:origin-(--bits-context-menu-content-transform-origin) drop:ring-1 drop:ring-foreground/10 drop:border drop:shadow-md drop:shadow-lg";

/** The surface rows sit on: 14px around 10px rows inside a 4px inset, so the corners run concentric. */
export const menuPanelClass = `${RAW_PANEL} t-dropdown max-h-[var(--bits-floating-available-height,100svh)] overflow-x-hidden overflow-y-auto overscroll-contain rounded-xl shadow-edge-raised outline-none data-closed:overflow-hidden`;

/** A line with nothing above or below it to part, or right after another line, goes. */
export const menuSeparatorClass = "first:hidden last:hidden [[data-slot$=menu-separator]+&]:hidden";
