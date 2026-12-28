import { describe, expect, it } from "vite-plus/test";
import { funnelStages, shareText } from "#src/charts/funnel.js";

describe("funnelStages", () => {
  it("gives each stage its share of the first and of the one before", () => {
    const rows = funnelStages([
      { label: "Leads", value: 200 },
      { label: "Calls", value: 80 },
      { label: "Won", value: 20 },
    ]);
    expect(rows.map((d) => d.share)).toEqual([1, 0.4, 0.1]);
    expect(rows.map((d) => d.kept)).toEqual([null, 0.4, 0.25]);
  });

  it("never divides by an empty stage", () => {
    const rows = funnelStages([
      { label: "Leads", value: 0 },
      { label: "Won", value: 0 },
    ]);
    expect(rows.map((d) => [d.share, d.kept])).toEqual([
      [0, null],
      [0, null],
    ]);
  });
});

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
