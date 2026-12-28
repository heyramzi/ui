import { describe, expect, it } from "vite-plus/test";
import { scaleBand } from "d3-scale";
import { labelTicks } from "#src/charts/label-ticks.js";

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const ticks = labelTicks(String);
const band = (width: number) => scaleBand().domain(months).range([0, width]);

describe("labelTicks", () => {
  it("keeps every label where they fit", () => {
    expect(ticks(band(600))).toEqual(months);
  });

  it("drops every other label on a phone", () => {
    expect(ticks(band(280))).toEqual(["Jan", "Mar", "May", "Jul", "Sep", "Nov"]);
  });

  it("keeps short names beside a long one that still fits", () => {
    const ages = ["Not due", "1-30", "31-60", "60+"];
    expect(ticks(scaleBand().domain(ages).range([0, 170]))).toEqual(ages);
  });

  it("leaves an unmeasured plot and a single label alone", () => {
    expect(ticks(band(0))).toEqual(months);
    expect(ticks(scaleBand().domain(["A very long name indeed"]).range([0, 40]))).toHaveLength(1);
  });
});
