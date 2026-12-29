import { describe, expect, it } from "vite-plus/test";
import { scaleBand, scaleUtc } from "d3-scale";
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

  it("starts on the second name when the first would run into the value axis", () => {
    const years = [2021, 2022, 2023, 2024, 2025, 2026].map((y) => `Fiscal year ${y}`);
    expect(ticks(scaleBand().domain(years).range([0, 298]))).toEqual([years[1], years[4]]);
  });

  it("gives a narrow plot of dates more than one", () => {
    const dates = scaleUtc()
      .domain([Date.UTC(2026, 9, 15), Date.UTC(2026, 10, 28)])
      .range([0, 262]);
    const named = labelTicks((d) => (d as Date).toISOString().slice(5, 10));
    expect(named(dates).length).toBeGreaterThan(1);
  });

  it("leaves an unmeasured plot and a single label alone", () => {
    expect(ticks(band(0))).toEqual(months);
    expect(ticks(scaleBand().domain(["A very long name indeed"]).range([0, 40]))).toHaveLength(1);
  });
});
