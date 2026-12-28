/** How far past a neighbour's middle the held card goes before the slot moves: a fifth of it, up to 12px. */
const pullOf = (height: number) => Math.min(height / 5, 12);

export type HeldCard = {
  /** The held card's top edge, measured from where the first card rests. */
  top: number;
  height: number;
};

/**
 * The slot a held card belongs in, from 0 to `heights.length`. It reads where cards rest, never
 * where they are on screen: the slot moves them, so a live position would send it back and forth.
 *
 * The slot goes down when the held card's bottom edge passes the next card's middle, and up when
 * its top edge passes the one above. The two lines sit a gap and two pulls apart, so a hand that
 * shakes on one of them moves nothing.
 *
 * `heights` leaves the held card out. `current` is the slot shown now, or null on the way in.
 */
export function magnetSlot(
  heights: readonly number[],
  gap: number,
  held: HeldCard,
  current: number | null,
): number {
  const rest: number[] = [];
  let y = 0;
  for (const height of heights) {
    rest.push(y + height / 2);
    y += height + gap;
  }

  const bottom = held.top + held.height;
  const centre = held.top + held.height / 2;
  // Cards under the slot sit lower by the slot and its gap.
  const room = held.height > 0 ? held.height + gap : 0;

  let slot =
    current === null
      ? rest.filter((middle) => middle < centre).length
      : Math.min(current, heights.length);
  while (slot < heights.length && bottom > rest[slot] + room + pullOf(heights[slot])) slot++;
  while (slot > 0 && held.top < rest[slot - 1] - pullOf(heights[slot - 1])) slot--;
  return slot;
}
