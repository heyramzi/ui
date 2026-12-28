import type { Side } from "#src/onboarding/types.js";

type Rect = { x: number; y: number; width: number; height: number };

/** Where the light and the card stand, in page pixels. `rect` includes the light's margin. */
export type Pose = { rect: Rect; radius: number; x: number; y: number; side: Side };

/** How far the light reaches past its target. */
export const LIGHT_MARGIN = 8;
/** Half the arrow's base, plus a card corner. */
const ARROW_INSET = 24;

/** The target's own corner, one margin further out, so the two curves share a centre. */
export function lightRadius(target: Element | null, rect: Rect): number {
  const corner = target ? getComputedStyle(target).borderTopLeftRadius : "0px";
  const size = Number.parseFloat(corner) || 0;
  const half = Math.min(rect.width, rect.height) / 2;
  return corner.includes("%") ? half : Math.min(size + LIGHT_MARGIN, half);
}

/** Everything but the lit rounded box. The same commands every time, so CSS can ease between two. */
export function dimPath({ rect, radius: r }: Pose): string {
  const { x, y } = rect;
  const right = x + rect.width;
  const bottom = y + rect.height;
  const arc = `A${r} ${r} 0 0 1`;
  return (
    `path(evenodd, "M0 0H99999V99999H0Z` +
    `M${x + r} ${y}H${right - r}${arc} ${right} ${y + r}V${bottom - r}${arc} ${right - r} ${bottom}` +
    `H${x + r}${arc} ${x} ${bottom - r}V${y + r}${arc} ${x + r} ${y}Z")`
  );
}

/** The arrow's place along the card's edge: the middle of the stretch that faces the target. */
export function arrowAt({ rect, x, y, side }: Pose, width: number, height: number): number {
  const across = side === "top" || side === "bottom";
  const [card, length] = across ? [x, width] : [y, height];
  const [target, span] = across ? [rect.x, rect.width] : [rect.y, rect.height];
  const middle = (Math.max(card, target) + Math.min(card + length, target + span)) / 2 - card;
  return Math.max(ARROW_INSET, Math.min(length - ARROW_INSET, middle));
}
