import { expect, test } from "vite-plus/test";
import { beamPath } from "#src/effects/animated-beam/beam-path.js";

function box(rect: [number, number, number, number], own = rect.slice(2)) {
  return {
    getBoundingClientRect: () => new DOMRect(...rect),
    offsetWidth: own[0],
    offsetHeight: own[1],
  } as unknown as HTMLElement;
}

test("draws in the container's own pixels under a scaled ancestor", () => {
  const container = box([100, 0, 200, 50], [400, 100]);
  const path = beamPath(container, box([100, 0, 20, 50]), box([280, 0, 20, 50]), "right", "left");

  expect(path).toMatchObject({ width: 400, height: 100, head: [40, 50] });
  expect(path.d).toMatch(/360,50$/);
});

test("sends the light down a line that goes straight down", () => {
  const path = beamPath(
    box([0, 0, 100, 300]),
    box([40, 0, 20, 20]),
    box([40, 200, 20, 20]),
    "center",
    "center",
  );

  expect(path.travel[0]).toBe(0);
  expect(path.travel[1]).toBeGreaterThan(200);
});
