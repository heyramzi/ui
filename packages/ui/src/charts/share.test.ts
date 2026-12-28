import { describe, expect, it } from "vite-plus/test";
import { shareText } from "#src/charts/share.js";

describe("shareText", () => {
  it("keeps one decimal under 10%", () => {
    expect([1, 0.459, 0.085, 0.006, 0].map(shareText)).toEqual([
      "100%",
      "46%",
      "8.5%",
      "0.6%",
      "0%",
    ]);
  });
});
