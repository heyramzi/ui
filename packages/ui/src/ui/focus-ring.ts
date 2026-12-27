/** The kit's one focus ring in place of shadcn's. A utility, because a variant's own shadow would
 * cover the rule in tokens/base.css. High contrast mode drops shadows, and `outline-hidden` draws an
 * outline there and nowhere else. */
export const FOCUS_RING =
  "drop:focus-visible:ring-3 drop:focus-visible:ring-[3px] drop:focus-visible:ring-ring/50 drop:focus-visible:ring-destructive/20 drop:dark:focus-visible:ring-destructive/40 focus-visible:shadow-(--ring-focus) focus-visible:outline-hidden";
