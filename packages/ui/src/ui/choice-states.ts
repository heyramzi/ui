import { FOCUS_RING } from "#src/ui/focus-ring.js";

/** One set of states for a checkbox's square and a radio's circle.
 *
 *   rest       the 3:1 edge, pressed in a little, like a field
 *   hover      the edge darkens
 *   on         filled, with no shadow: the inset one drew a grey rim on it
 *   error      a red edge with no halo, on or off: a halo means focus
 *   error+focus  the focus ring, in red
 *
 * As on a field, the focused edge and ring are one 2px outline: a hair of the page showed between
 * the two, and Windows' high contrast mode drops shadows, which left no focus at all.
 *
 * `[:where(&)]` weighs nothing, so the focus ring wins over the resting shadow. */
export const CHOICE = [
  FOCUS_RING,
  // Inside a card label shadcn takes the ring off the control. Ours keeps it.
  "drop:group-has-[:focus-visible]/field-label:ring-0 drop:group-has-[:focus-visible]/field-label:not-data-checked:border-input drop:group-has-[:focus-visible]/field-label:data-checked:border-primary",
  "drop:aria-invalid:ring-3 drop:aria-invalid:aria-checked:border-primary drop:dark:aria-invalid:border-destructive/50",
  "focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-ring focus-visible:outline-solid",
  "aria-invalid:focus-visible:shadow-(--ring-focus-error) aria-invalid:focus-visible:outline-destructive",
  "[:where(&[data-state=unchecked])]:shadow-field",
  "hover:[&[data-state=unchecked]:not(:disabled,:focus-visible,[aria-invalid=true])]:border-foreground/60",
].join(" ");
