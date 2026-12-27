import { IsMobile } from "#src/shadcn/hooks/is-mobile.svelte.js";

type Side = "top" | "right" | "bottom" | "left";

/** The side a panel opens on. Beside its trigger on a phone it ran off the screen, since floating-ui
 * only flips to the opposite side, so there it opens below. */
export function popupSide(side: () => Side | undefined): { readonly current: Side | undefined } {
  const phone = new IsMobile();
  return {
    get current() {
      const asked = side();
      return phone.current && (asked === "left" || asked === "right") ? "bottom" : asked;
    },
  };
}
