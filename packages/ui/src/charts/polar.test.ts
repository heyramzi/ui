import { describe, expect, it } from "vite-plus/test";
import {
  nearestAngle,
  polarLayout,
  POLAR_LINE,
  TAU,
  textWidth,
  wrapName,
} from "#src/charts/polar.js";

const LONG = [
  "Discovery workshop",
  "Content audit",
  "Wireframes",
  "Visual design",
  "Client feedback rounds",
  "Front-end build",
  "CMS setup",
  "Content migration",
  "Testing and accessibility",
  "Launch and training",
];
const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");

type Layout = ReturnType<typeof polarLayout>;
function boxes({ cx, cy, labels }: Layout) {
  return labels.map((l) => {
    const left = cx + l.x - { start: 0, middle: l.width / 2, end: l.width }[l.anchor];
    const top = cy + l.y - POLAR_LINE / 2;
    return { left, top, right: left + l.width, bottom: top + l.lines.length * POLAR_LINE };
  });
}

function expectClear(layout: Layout, width: number, height: number) {
  const all = boxes(layout);
  for (const [i, a] of all.entries()) {
    expect(a.left).toBeGreaterThanOrEqual(-0.01);
    expect(a.top).toBeGreaterThanOrEqual(-0.01);
    expect(a.right).toBeLessThanOrEqual(width + 0.01);
    expect(a.bottom).toBeLessThanOrEqual(height + 0.01);
    for (const b of all.slice(i + 1)) {
      const apart =
        a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top;
      expect(apart).toBe(true);
    }
  }
}

describe("polarLayout", () => {
  const spaces = [
    [800, 420],
    [326, 420],
    [326, 320],
    [240, 240],
    [150, 150],
  ] as const;

  it.each(spaces)("keeps every name inside and off the others at %d by %d", (width, height) => {
    for (let n = 3; n <= 10; n++) {
      expectClear(polarLayout({ names: LONG.slice(0, n), width, height }), width, height);
    }
    const values = MONTHS.map((_, i) => `$${(i + 9) * 1370}`);
    expectClear(polarLayout({ names: MONTHS, values, width, height, round: true }), width, height);
  });

  it("names all 10 long axes on a phone, and leaves the shape a good size", () => {
    const layout = polarLayout({ names: LONG, width: 326, height: 420 });
    expect(layout.labels.map((l) => l.lines.join(" "))).toEqual(LONG);
    expect(layout.radius).toBeGreaterThanOrEqual(70);
  });

  it("puts a value under each name when there's room, and drops them all when there isn't", () => {
    const values = MONTHS.map(() => "$14,200");
    const at = (size: number) =>
      polarLayout({ names: MONTHS, values, width: size, height: size, round: true }).labels;
    expect(at(400).every((l) => l.lines[1] === "$14,200")).toBe(true);
    expect(at(150).some((l) => l.lines.includes("$14,200"))).toBe(false);
  });

  it("draws nothing it can't place, and survives no size and no names", () => {
    expect(polarLayout({ names: LONG, width: 0, height: 0 })).toMatchObject({
      radius: 0,
      labels: [],
    });
    expect(polarLayout({ names: [], width: 200, height: 200 }).labels).toEqual([]);
  });
});

describe("nearestAngle", () => {
  it("goes clockwise from the top and wraps back to it", () => {
    expect(nearestAngle(0, -10, 4)).toBe(0);
    expect(nearestAngle(10, 0, 4)).toBe(1);
    expect(nearestAngle(0, 10, 4)).toBe(2);
    expect(nearestAngle(-10, 0, 4)).toBe(3);
    const nearlyRound = TAU - 0.1;
    expect(nearestAngle(Math.sin(nearlyRound), -Math.cos(nearlyRound), 4)).toBe(0);
  });
});

it("wraps between words only", () => {
  expect(wrapName("Testing and accessibility", 60)).toEqual(["Testing", "and", "accessibility"]);
  expect(wrapName("Testing and accessibility", Infinity)).toHaveLength(1);
  expect(textWidth("WWW")).toBeGreaterThan(textWidth("iii"));
});
