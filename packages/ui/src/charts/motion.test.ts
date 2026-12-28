import { describe, expect, it } from "vite-plus/test";
import { countFrame } from "#src/charts/motion.js";

const frames = (from: number, to: number) =>
  Array.from({ length: 101 }, (_, i) => countFrame(from, to, i / 100));

describe("countFrame", () => {
  it("counts whole numbers in whole numbers", () => {
    expect(frames(0, 8100).every(Number.isInteger)).toBe(true);
  });

  it("keeps the decimals of its ends", () => {
    expect(frames(0, 12.5).every((n) => Number.isInteger(Math.round(n * 1e6) / 1e5))).toBe(true);
  });

  it("moves a share through whole percents", () => {
    expect(new Set(frames(0, 1)).size).toBe(101);
  });

  it("lands on the value exactly", () => {
    expect(countFrame(0, 0.1 + 0.2, 1)).toBe(0.1 + 0.2);
  });
});
