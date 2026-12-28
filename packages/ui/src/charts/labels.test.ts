import { flushSync, mount, unmount, type Component } from "svelte";
import { afterEach, describe, expect, it } from "vite-plus/test";
import AreaChart from "#src/charts/area-chart.svelte";
import BarChart from "#src/charts/bar-chart.svelte";
import DonutChart from "#src/charts/donut-chart.svelte";
import { chartLabels, DEFAULT_CHART_LABELS, type ChartLabels } from "#src/charts/labels.js";
import LineChart from "#src/charts/line-chart.svelte";
import RingChart from "#src/charts/ring-chart.svelte";
import Sparkline from "#src/charts/sparkline.svelte";

const FRENCH: ChartLabels = {
  chart: "graphique",
  noData: "Aucune donnée",
  range: (first, last) => `De ${first} à ${last}`,
  trend: ({ name, first, last, low, high }) =>
    `${name} : début ${first}, fin ${last}, min ${low}, max ${high}.`,
  emptySeries: (name) => `${name} : rien.`,
  total: "Somme",
  shareOfTotal: "Part du tout",
  shareOfGoal: "Part du but",
  latest: "Dernier",
  average: (days) => `Moyenne sur ${days} j`,
  averageTo: (end, days) => `Moyenne sur ${days} j au ${end}`,
  weekOf: (start) => `Semaine du ${start}`,
};

let app: object | undefined;
afterEach(() => {
  if (app) void unmount(app);
  document.body.innerHTML = "";
});

function render<Props extends Record<string, unknown>>(chart: Component<Props>, props: Props) {
  app = mount(chart, { target: document.body, props });
  flushSync();
  const spoken = [...document.querySelectorAll("[aria-label], [aria-roledescription]")].flatMap(
    (el) => [el.getAttribute("aria-label"), el.getAttribute("aria-roledescription")],
  );
  return [document.body.textContent, ...spoken].join(" ").replace(/\s+/g, " ");
}

const ENGLISH =
  /\b(no data|less|more|total|share|first|last|low|high|to|none|chart|kept|value|stage|step|day|cell|point|name|axis|category)\b/i;

describe("chart labels", () => {
  it("keeps the English word for a label left out", () => {
    expect(chartLabels({ total: "Somme" })).toEqual({ ...DEFAULT_CHART_LABELS, total: "Somme" });
  });

  const months = [
    { m: "janv.", v: 12 },
    { m: "févr.", v: 30 },
  ];
  const keyed = { label: "Ventes", xLabel: "Mois", labels: FRENCH, xKey: "m" as const };
  const ventes = [{ key: "v" as const, label: "Ventes" }];

  it.each([
    ["area", () => render(AreaChart, { ...keyed, data: months, series: ventes })],
    ["line", () => render(LineChart, { ...keyed, data: months, series: ventes })],
    [
      "bar",
      () => render(BarChart, { ...keyed, data: months, yKey: "v" as const, yLabel: "Ventes" }),
    ],
    [
      "sparkline",
      () => render(Sparkline, { ...keyed, data: months, yKey: "v" as const, yLabel: "Ventes" }),
    ],
  ])("leaves no English in a chart of months: %s", (_name, draw) => {
    const text = draw();
    expect(text).toContain("De janv. à févr.");
    expect(text).toContain("graphique");
    expect(text).not.toMatch(ENGLISH);
  });

  it("names a donut's total in the reader's words", () => {
    const text = render(DonutChart, {
      labels: FRENCH,
      data: months,
      labelKey: "m" as const,
      valueKey: "v" as const,
    });
    expect(text).toContain("Somme: 42");
    expect(text).toContain("Part du tout");
    expect(text).not.toMatch(ENGLISH);
  });

  it("leaves no English in a ring", () => {
    const data = [
      { label: "Morel", value: 12, maxValue: 24 },
      { label: "Pine", value: 30, maxValue: 40 },
    ];
    const text = render(RingChart, { labels: FRENCH, xLabel: "Client", data });
    expect(text).toContain("Somme: 42");
    expect(text).toContain("Part du but");
    expect(text).not.toMatch(ENGLISH);
  });

  it("leaves no English in a smoothed line", () => {
    const data = Array.from({ length: 60 }, (_, i) => ({
      m: new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10),
      v: i,
    }));
    const text = render(AreaChart, {
      ...keyed,
      data,
      series: ventes,
      smoothing: { rangeDays: 60 },
    });
    expect(text).toContain("Moyenne sur 7 j au 2026-");
    expect(text).not.toMatch(ENGLISH);
  });

  it.each([
    ["area", () => render(AreaChart, { ...keyed, data: [] })],
    ["line", () => render(LineChart, { ...keyed, data: [] })],
    ["bar", () => render(BarChart, { ...keyed, data: [] })],
    [
      "donut",
      () =>
        render(DonutChart, {
          labels: FRENCH,
          data: [] as typeof months,
          labelKey: "m" as const,
          valueKey: "v" as const,
        }),
    ],
  ])("says so in an empty %s", (_name, draw) => {
    const text = draw();
    expect(text).toContain("Aucune donnée");
    expect(text).not.toMatch(ENGLISH);
  });
});
