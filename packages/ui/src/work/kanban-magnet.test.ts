import { describe, expect, it } from "vite-plus/test";
import { magnetSlot } from "#src/work/kanban-magnet.js";

const GAP = 6;
const HEIGHTS = [62, 120, 40, 62];
const HELD = 62;

/** Every slot the held card takes on a path of top edges. */
function walk(tops: number[], from: number | null, heights = HEIGHTS, height = HELD) {
  let slot = from;
  return tops.map((top) => (slot = magnetSlot(heights, GAP, { top, height }, slot)));
}
const range = (from: number, to: number) =>
  Array.from({ length: Math.abs(to - from) + 1 }, (_, i) => from + Math.sign(to - from) * i);

describe("magnetSlot", () => {
  it("only ever goes down on the way down, and up on the way up, through every slot", () => {
    const down = walk(range(-80, 500), null);
    expect(down).toEqual(down.toSorted((a, b) => a - b));
    expect([...new Set(down)]).toEqual([0, 1, 2, 3, 4]);

    const up = walk(range(500, -80), 4);
    expect(up).toEqual(up.toSorted((a, b) => b - a));
    expect([...new Set(up)]).toEqual([4, 3, 2, 1, 0]);
  });

  it("holds its slot while the hand shakes, wherever the card is held", () => {
    for (const height of [40, 62, 200]) {
      for (const top of range(-80, 500)) {
        const settled = magnetSlot(HEIGHTS, GAP, { top, height }, null);
        const shaken = walk(
          [top + 5, top - 5, top + 5, top - 5, top + 5],
          settled,
          HEIGHTS,
          height,
        );
        expect(new Set(shaken.slice(1)).size, `top ${top}, height ${height}`).toBe(1);
      }
    }
  });

  it("keeps a card that hasn't moved in its own place", () => {
    let top = 0;
    HEIGHTS.forEach((height, index) => {
      const others = HEIGHTS.filter((_, i) => i !== index);
      expect(magnetSlot(others, GAP, { top, height }, index)).toBe(index);
      top += height + GAP;
    });
  });

  it("gives an empty column its one slot", () => {
    expect(magnetSlot([], GAP, { top: 300, height: HELD }, null)).toBe(0);
  });
});
