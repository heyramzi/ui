import { FOCUS_RING } from "#src/ui/focus-ring.js";

/* One set of states for every field, written 4 times because Tailwind needs whole class names: on
 * the field itself, on a box around one, on a native select's box, and on the cells of a code.
 *
 *   rest       the 3:1 edge, pressed in a little
 *   hover      the edge darkens, never on a field you can't type in
 *   focus      the edge and the ring are one colour, and they arrive at once
 *   error      a red edge, with no halo: a halo means focus
 *   error+focus  the same ring as focus, in red
 *   read-only  a grey wash and a quiet edge, the text at full strength
 *   disabled   the wash, and everything faded
 *   autofill   looks filled, without the browser's yellow or blue
 *
 * `[:where(&)]` weighs nothing, so any class an app sets on the field wins over a resting look. */

/** Only colour moves. Focus arrives at once and leaves softly. */
const MOTION =
  "transition-[color,background-color,border-color] duration-[var(--duration-quick)] ease-[var(--ease-smooth-out)]";

/** The edge, the fill and the small inset shadow a field rests on. */
const SURFACE =
  "drop:border-input drop:bg-transparent drop:dark:bg-input/30 drop:shadow-xs [:where(&)]:border-input [:where(&)]:shadow-field dark:[:where(&)]:bg-input/30";

const ERROR =
  "drop:aria-invalid:ring-3 drop:aria-invalid:ring-destructive/20 drop:dark:aria-invalid:ring-destructive/40 drop:dark:aria-invalid:border-destructive/50";

/* A focused field also draws its edge and ring as one 2px outline. The edge is a border and the ring
 * a shadow, so a hair of the page showed between them on every corner. Windows' high contrast mode
 * drops shadows, and there the outline is the only focus left. */

/** What's typed: never red in a red field, no browser fill, and no number arrows, which pushed
 * right-aligned figures 15px in. The up and down keys still count. */
const VALUE = [
  "text-foreground",
  // 16px wherever a finger types: under that, iOS zooms the page in, on an iPad too.
  "any-pointer-coarse:text-base",
  "autofill:bg-clip-text autofill:[-webkit-text-fill-color:var(--color-foreground)]",
  "[&[type=number]]:[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
].join(" ");

/** On an input, a textarea or a select's trigger. */
export const FIELD = [
  MOTION,
  SURFACE,
  ERROR,
  VALUE,
  FOCUS_RING,
  "rounded-lg focus-visible:duration-0",
  "hover:[&:not(:focus-visible,:disabled,[readonly],[aria-invalid=true])]:border-foreground/60",
  "focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-ring focus-visible:outline-solid",
  "aria-invalid:focus-visible:shadow-(--ring-focus-error) aria-invalid:focus-visible:outline-destructive",
  "[:where(&[readonly])]:border-border [:where(&[readonly])]:bg-foreground/4 [:where(&[readonly])]:shadow-none dark:[:where(&[readonly])]:bg-foreground/4",
  "[:where(&:disabled)]:bg-foreground/8 dark:[:where(&:disabled)]:bg-foreground/8",
  // The clipped fill goes with the browser's own, so dark paints it back.
  "dark:autofill:inset-shadow-[0_0_0_100vmax_color-mix(in_oklab,var(--color-input)_30%,transparent)]",
].join(" ");

/** 28px, Select's small size. A finger still gets 40px, as on a small Button. */
export const FIELD_SM =
  "h-7 px-2 file:h-4.5 any-pointer-coarse:file:h-7.5 md:text-(length:--text-control) any-pointer-coarse:h-10 any-pointer-coarse:px-2.5";

/** On the box around a bare field and its icons, units and buttons. */
export const FIELD_BOX = [
  MOTION,
  SURFACE,
  "rounded-lg has-[[data-slot=input-group-control]:focus-visible]:duration-0",
  "drop:has-[[data-slot=input-group-control]:focus-visible]:[&:not(:has([popover]_[data-slot=input-group-control]:focus-visible))]:ring-ring/50 drop:has-[[data-slot=input-group-control]:focus-visible]:[&:not(:has([popover]_[data-slot=input-group-control]:focus-visible))]:ring-3",
  "has-[[data-slot=input-group-control]:focus-visible]:[&:not(:has([popover]_[data-slot=input-group-control]:focus-visible))]:shadow-(--ring-focus)",
  "has-[[data-slot=input-group-control]:focus-visible]:[&:not(:has([popover]_[data-slot=input-group-control]:focus-visible))]:outline-2 has-[[data-slot=input-group-control]:focus-visible]:[&:not(:has([popover]_[data-slot=input-group-control]:focus-visible))]:-outline-offset-1 has-[[data-slot=input-group-control]:focus-visible]:[&:not(:has([popover]_[data-slot=input-group-control]:focus-visible))]:outline-ring has-[[data-slot=input-group-control]:focus-visible]:[&:not(:has([popover]_[data-slot=input-group-control]:focus-visible))]:outline-solid",
  "drop:has-[[data-slot][aria-invalid=true]]:[&:not(:has([popover]_[data-slot][aria-invalid=true]))]:ring-destructive/20 drop:dark:has-[[data-slot][aria-invalid=true]]:[&:not(:has([popover]_[data-slot][aria-invalid=true]))]:ring-destructive/40 drop:has-[[data-slot][aria-invalid=true]]:[&:not(:has([popover]_[data-slot][aria-invalid=true]))]:ring-3",
  "has-[[data-slot=input-group-control][aria-invalid=true]:focus-visible]:[&:not(:has([popover]_[data-slot=input-group-control]:focus-visible))]:border-destructive has-[[data-slot=input-group-control][aria-invalid=true]:focus-visible]:[&:not(:has([popover]_[data-slot=input-group-control]:focus-visible))]:shadow-(--ring-focus-error) has-[[data-slot=input-group-control][aria-invalid=true]:focus-visible]:[&:not(:has([popover]_[data-slot=input-group-control]:focus-visible))]:outline-destructive",
  "hover:[&:not(:focus-within,:has([data-slot=input-group-control]:is(:disabled,[readonly]),[aria-invalid=true]))]:border-foreground/60",
  "[:where(&:has([data-slot=input-group-control][readonly]))]:border-border [:where(&:has([data-slot=input-group-control][readonly]))]:bg-foreground/4 [:where(&:has([data-slot=input-group-control][readonly]))]:shadow-none dark:[:where(&:has([data-slot=input-group-control][readonly]))]:bg-foreground/4",
  // Half of the disabled field's own, because the field inside fades itself and the box can't.
  "[:where(&:has([data-slot=input-group-control]:disabled))]:border-input/50 [:where(&:has([data-slot=input-group-control]:disabled))]:bg-foreground/4 dark:[:where(&:has([data-slot=input-group-control]:disabled))]:bg-foreground/4",
  // A combobox's search box has the popover's edge, so it draws no ring of its own.
  "in-data-[slot=combobox-content]:focus-within:shadow-none in-data-[slot=combobox-content]:focus-within:outline-none",
].join(" ");

/** On the bare field in that box. */
export const FIELD_BARE = VALUE;

/** On the box around a native select, the only place shadcn takes a class. `drop:` can't reach the
 * select, so each class wins by coming later. An app's `[&_select]:` still beats a resting one. */
export const FIELD_WITHIN = [
  "[&>:where(select)]:rounded-lg [&>:where(select)]:text-foreground [&>:where(select)]:shadow-field",
  "[&>:where(select)]:transition-[color,background-color,border-color] [&>:where(select)]:duration-[var(--duration-quick)] [&>:where(select)]:ease-[var(--ease-smooth-out)]",
  "dark:hover:[&>:where(select)]:bg-input/30 hover:[&>:where(select):not(:focus-visible,:disabled,[aria-invalid=true])]:border-foreground/60",
  "[&>:where(select):focus-visible]:ring-0 [&>:where(select):focus-visible]:shadow-(--ring-focus) [&>:where(select):focus-visible]:duration-0",
  "[&>:where(select):focus-visible]:outline-2 [&>:where(select):focus-visible]:-outline-offset-1 [&>:where(select):focus-visible]:outline-ring [&>:where(select):focus-visible]:outline-solid",
  "[&>:where(select)[aria-invalid=true]]:ring-0 dark:[&>:where(select)[aria-invalid=true]]:border-destructive",
  "[&>:where(select)[aria-invalid=true]:focus-visible]:shadow-(--ring-focus-error) [&>:where(select)[aria-invalid=true]:focus-visible]:outline-destructive",
  "[&>:where(select:disabled)]:bg-foreground/8 dark:[&>:where(select:disabled)]:bg-foreground/8",
  "[&>:where(select):autofill]:bg-clip-text [&>:where(select):autofill]:[-webkit-text-fill-color:var(--color-foreground)] dark:[&>:where(select):autofill]:inset-shadow-[0_0_0_100vmax_color-mix(in_oklab,var(--color-input)_30%,transparent)]",
].join(" ");

/** On each cell of a code. The real field lies over the cells, so its states are read from the root. */
export const FIELD_CELL = [
  MOTION,
  SURFACE,
  "text-foreground",
  "drop:data-[active=true]:ring-3 drop:data-[active=true]:ring-ring/50 drop:data-[active=true]:aria-invalid:ring-destructive/20 drop:dark:data-[active=true]:aria-invalid:ring-destructive/40",
  "data-[active=true]:shadow-(--ring-focus) data-[active=true]:duration-0",
  "data-[active=true]:outline-2 data-[active=true]:-outline-offset-1 data-[active=true]:outline-ring data-[active=true]:outline-solid",
  "data-[active=true]:aria-invalid:outline-destructive data-[active=true]:group-has-[input[aria-invalid=true]]/input-otp:outline-destructive",
  "group-hover/input-otp:[[data-pin-input-root]:not(:focus-within,:has(:disabled,[aria-invalid=true]))_&]:border-foreground/60",
  "group-has-[input[aria-invalid=true]]/input-otp:border-destructive",
  "group-has-[input[data-success]]/input-otp:border-success group-has-[input[data-success]]/input-otp:bg-success/10 group-has-[input[data-success]]/input-otp:text-success-ink",
  // `!` because the kit's own ring rule in tokens/primitives.css outranks a utility.
  "data-[active=true]:aria-invalid:shadow-(--ring-focus-error) data-[active=true]:group-has-[input[aria-invalid=true]]/input-otp:shadow-(--ring-focus-error)!",
  "[:where([data-pin-input-root]:has(:disabled)_&)]:bg-foreground/8 dark:[:where([data-pin-input-root]:has(:disabled)_&)]:bg-foreground/8",
].join(" ");
