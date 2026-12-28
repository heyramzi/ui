import { describe, expect, it } from "vite-plus/test";
import { pillCenter } from "#src/charts/axis-pill.js";

describe("pillCenter", () => {
  it("sits on the hovered point", () => {
    expect(pillCenter(150, 60, 300)).toBe(150);
  });

  it("stays inside the plot at both ends", () => {
    expect(pillCenter(0, 60, 300)).toBe(30);
    expect(pillCenter(300, 60, 300)).toBe(270);
  });

  it("centers a pill wider than the plot", () => {
    expect(pillCenter(0, 400, 300)).toBe(150);
  });
});
