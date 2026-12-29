import { describe, expect, it } from "vite-plus/test";
import {
  applyPlan,
  buildRows,
  dayCapacity,
  isSamePlan,
  parseHours,
  trayTasks,
} from "#src/work/workload/logic.js";
import type { WorkloadPerson, WorkloadTask } from "#src/work/workload/types.js";

const days = ["2026-10-19", "2026-10-20", "2026-10-21", "2026-10-22", "2026-10-23"];
const [mon, tue, wed, thu, fri] = days;

const person = (id: string, capacityMinutes: number | null = 2100): WorkloadPerson => ({
  id,
  name: id,
  capacityMinutes,
});
const task = (id: string, over: Partial<WorkloadTask> = {}): WorkloadTask => ({
  id,
  title: id,
  personId: "ana",
  estimateMinutes: null,
  days: [],
  ...over,
});
const on = (date: string, minutes: number) => [{ date, minutes }];

describe("buildRows", () => {
  it("adds up a week and counts a task over several days once", () => {
    const [row] = buildRows(
      [person("ana")],
      [
        task("a", {
          estimateMinutes: 480,
          days: [
            { date: mon, minutes: 240 },
            { date: tue, minutes: 240 },
          ],
        }),
        task("b", { estimateMinutes: 120, days: on(tue, 120) }),
      ],
      days,
    );
    expect(row.load).toMatchObject({ count: 2, minutes: 600, over: 0, left: 1500 });
    expect(row.cells[1].load).toMatchObject({ count: 2, minutes: 360, capacity: 420 });
  });

  it("says how far past capacity a day and a week are", () => {
    const [row] = buildRows(
      [person("ana", 600)],
      [task("a", { estimateMinutes: 660, days: on(mon, 660) })],
      days,
    );
    expect(row.load).toMatchObject({ over: 60, left: 0 });
    expect(row.cells[0].load.over).toBe(660 - 120);
  });

  it("never claims room left when an estimate is missing", () => {
    const [row] = buildRows(
      [person("ana")],
      [task("a", { days: on(mon, 0) }), task("b", { estimateMinutes: 360, days: on(mon, 360) })],
      days,
    );
    expect(row.load).toMatchObject({ count: 2, unestimated: 1, minutes: 360, left: null });
    expect(row.cells[0].entries[0].minutes).toBeNull();
  });

  it("tells no capacity from a capacity of 0", () => {
    const work = [task("a", { estimateMinutes: 60, days: on(mon, 60) })];
    expect(buildRows([person("ana", null)], work, days)[0].load).toMatchObject({
      over: 0,
      left: null,
    });
    expect(buildRows([person("ana", 0)], work, days)[0].load).toMatchObject({ over: 60, left: 0 });
  });

  it("keeps empty people, and puts loose work last only when there is some", () => {
    const people = [person("ana"), person("ben")];
    expect(buildRows(people, [], days).map((row) => row.person?.id)).toEqual(["ana", "ben"]);
    const loose = [
      task("a", { personId: null, days: on(mon, 0) }),
      task("b", { personId: "gone", days: on(tue, 0) }),
    ];
    const last = buildRows(people, loose, days).at(-1);
    expect(last?.person).toBeNull();
    expect(last?.load.count).toBe(2);
    // Another week's work isn't on show, so it makes no row.
    expect(
      buildRows(people, [task("c", { personId: null, days: on("2026-11-02", 0) })], days),
    ).toHaveLength(2);
  });
});

describe("trayTasks", () => {
  const tasks = [
    task("Refonte du site", { context: "Café Léon" }),
    task("Invoice", { overdue: true, personId: null }),
    task("Planned", { days: on(mon, 0) }),
    task("Audit", { overdue: true }),
  ];
  const ids = (list: WorkloadTask[]) => list.map((entry) => entry.id);

  it("puts overdue tasks apart and leaves out what has a day", () => {
    const tray = trayTasks(tasks);
    expect(ids(tray.overdue)).toEqual(["Invoice", "Audit"]);
    expect(ids(tray.rest)).toEqual(["Refonte du site"]);
  });

  it("searches titles and projects without accents, and filters by person", () => {
    expect(ids(trayTasks(tasks, { query: "cafe site" }).rest)).toEqual(["Refonte du site"]);
    expect(ids(trayTasks(tasks, { personId: null }).overdue)).toEqual(["Invoice"]);
    expect(ids(trayTasks(tasks, { personId: "ana" }).overdue)).toEqual(["Audit"]);
  });
});

describe("plans", () => {
  const spread = task("a", {
    estimateMinutes: 300,
    days: [
      { date: tue, minutes: 120 },
      { date: mon, minutes: 180 },
    ],
  });

  it("keeps the daily shares from the new day on", () => {
    const moved = applyPlan(spread, { personId: "ben", date: wed }, days);
    expect(moved.personId).toBe("ben");
    expect(moved.days).toEqual([
      { date: wed, minutes: 180 },
      { date: thu, minutes: 120 },
    ]);
    expect(applyPlan(spread, { personId: "ben", date: fri }, days).days).toEqual(on(fri, 180));
  });

  it("gives a tray task its whole estimate, and empties one sent back", () => {
    const loose = task("b", { estimateMinutes: 90 });
    expect(applyPlan(loose, { personId: "ana", date: mon }, days).days).toEqual(on(mon, 90));
    expect(applyPlan(spread, { personId: "ana", date: null }, days).days).toEqual([]);
  });

  it("knows a drop that changes nothing", () => {
    expect(isSamePlan(spread, { personId: "ana", date: tue })).toBe(true);
    expect(isSamePlan(spread, { personId: "ana", date: wed })).toBe(false);
    expect(isSamePlan(spread, { personId: "ben", date: tue })).toBe(false);
    expect(isSamePlan(task("c"), { personId: "ana", date: null })).toBe(true);
  });
});

describe("hours", () => {
  it("shares a week out over its days", () => {
    expect(dayCapacity(2100, 5)).toBe(420);
    expect(dayCapacity(null, 5)).toBeNull();
    expect(dayCapacity(0, 5)).toBe(0);
  });

  it("gives a day off no share of the week", () => {
    const sat = "2026-10-24";
    const work = [task("a", { estimateMinutes: 60, days: on(sat, 60) })];
    const cells = buildRows([person("ana")], work, [...days, sat], [sat])[0].cells;
    expect(cells[0].load.capacity).toBe(420);
    expect(cells.at(-1)?.load).toMatchObject({ minutes: 60, capacity: null, over: 0 });
  });

  it("reads a bare number as hours", () => {
    expect(parseHours("35")).toBe(2100);
    expect(parseHours("37,5")).toBe(2250);
    expect(parseHours("45 min")).toBe(45);
    expect(parseHours("7h 30m")).toBe(450);
    expect(parseHours("0")).toBe(0);
    expect(parseHours("lots")).toBeNull();
  });
});
