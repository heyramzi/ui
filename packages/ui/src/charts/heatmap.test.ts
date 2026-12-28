import { describe, expect, it } from "vite-plus/test";
import { calendarHeatmap, gridHeatmap } from "#src/charts/heatmap.js";

describe("calendarHeatmap", () => {
  const map = calendarHeatmap([
    { date: "2026-01-01", value: 0 },
    { date: "2026-01-05", value: 2 },
    { date: "2026-01-05", value: 6 },
    { date: "2026-02-02", value: 1 },
    { date: "2026-02-03", value: null },
  ]);
  const cell = (name: string) => map.cells.find((c) => c.name.includes(name));

  it("puts Monday on top and a new week in the next column", () => {
    expect(cell("Jan 1,")).toMatchObject({ col: 0, row: 3 });
    expect(cell("Jan 5,")).toMatchObject({ col: 1, row: 0 });
  });

  it("starts the week on Sunday when asked", () => {
    const sunday = calendarHeatmap([{ date: "2026-01-04", value: 1 }], 0);
    expect(sunday.cells[0].row).toBe(0);
    expect(sunday.rowLabels).toEqual(["", "Mon", "", "Wed", "", "Fri", ""]);
  });

  it("adds up a day's rows, and keeps zero apart from no data", () => {
    expect(cell("Jan 5,")).toMatchObject({ value: 8, level: 4 });
    expect(cell("Jan 1,")).toMatchObject({ value: 0, level: 0 });
    expect(cell("Jan 2,")).toMatchObject({ value: null, level: null });
    expect(cell("Feb 3,")).toMatchObject({ value: null, level: null });
    expect(cell("Feb 2,")?.level).toBe(1);
  });

  it("fills every day between the first and the last", () => {
    expect(map.cells).toHaveLength(34);
    expect(map.colLabels.map((m) => m.text)).toEqual(["Jan", "Feb"]);
  });

  it("reads a Date by its local day", () => {
    const late = calendarHeatmap([{ date: new Date(2026, 2, 29, 23, 30), value: 1 }]);
    expect(late.cells[0].name).toContain("Mar 29");
  });
});

describe("gridHeatmap", () => {
  it("fills the pairs the data leaves out, column by column", () => {
    const map = gridHeatmap([
      { x: "9:00", y: "Mon", value: 4 },
      { x: "9:00", y: "Tue", value: 1 },
      { x: "10:00", y: "Tue", value: 3 },
    ]);
    expect(map.cells.map((c) => [c.name, c.value])).toEqual([
      ["Mon, 9:00", 4],
      ["Tue, 9:00", 1],
      ["Mon, 10:00", null],
      ["Tue, 10:00", 3],
    ]);
  });
});
