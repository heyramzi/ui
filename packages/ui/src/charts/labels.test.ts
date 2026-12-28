import { flushSync, mount, unmount, type Component } from "svelte";
import { afterEach, describe, expect, it } from "vite-plus/test";
import AreaChart from "#src/charts/area-chart.svelte";
import BarChart from "#src/charts/bar-chart.svelte";
import DonutChart from "#src/charts/donut-chart.svelte";
import FunnelChart from "#src/charts/funnel-chart.svelte";
import HeatmapChart from "#src/charts/heatmap-chart.svelte";
import { chartLabels, DEFAULT_CHART_LABELS, type ChartLabels } from "#src/charts/labels.js";
import LineChart from "#src/charts/line-chart.svelte";
import RingChart from "#src/charts/ring-chart.svelte";
import SankeyChart from "#src/charts/sankey-chart.svelte";
import Sparkline from "#src/charts/sparkline.svelte";
import TimeSeriesChart from "#src/charts/time-series-chart.svelte";
import TreemapChart from "#src/charts/treemap-chart.svelte";
import RadarChart from "#src/charts/radar-chart.svelte";
import RadialBarChart from "#src/charts/radial-bar-chart.svelte";
import ScatterChart from "#src/charts/scatter-chart.svelte";
import WaterfallChart from "#src/charts/waterfall-chart.svelte";

const FRENCH: ChartLabels = {
  chart: "graphique",
  noData: "Aucune donnée",
  range: (first, last) => `De ${first} à ${last}`,
  trend: ({ name, first, last, low, high }) =>
    `${name} : début ${first}, fin ${last}, min ${low}, max ${high}.`,
  emptySeries: (name) => `${name} : rien.`,
  total: "Somme",
  less: "Moins",
  more: "Plus",
  shareOfFirst: "Part du départ",
  keptFrom: (stage) => `Gardés depuis ${stage}`,
  noChange: "aucun",
  shareOfTotal: "Part du tout",
  shareOfGoal: "Part du but",
  shareOf: (name) => `Part de ${name}`,
  flow: (source, target) => `${source} vers ${target}`,
  point: (n) => `Projet ${n}`,
  latest: "Dernier",
  date: "Jour",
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
const named = { label: "Ventes", xLabel: "Nom", yLabel: "Nombre", labels: FRENCH };

describe("chart labels", () => {
  it("keeps the English word for a label left out", () => {
    expect(chartLabels({ less: "Moins" })).toEqual({ ...DEFAULT_CHART_LABELS, less: "Moins" });
  });

  it("leaves no English in a funnel, its table or its summary", () => {
    const data = [
      { label: "Pistes", value: 200 },
      { label: "Signés", value: 20 },
    ];
    const text = render(FunnelChart, { ...named, data });
    expect(text).toContain("Part du départ : début 100");
    expect(text).toContain("De Pistes à Signés.");
    expect(text).toContain("graphique");
    expect(text).not.toMatch(ENGLISH);
  });

  it("leaves no English in a waterfall", () => {
    const data = [
      { label: "Ouverture", value: 100, total: true },
      { label: "Loyer", value: -30 },
    ];
    const text = render(WaterfallChart, { ...named, totalLabel: "Solde", data });
    expect(text).toContain("aucun");
    expect(text).not.toMatch(ENGLISH);
  });

  it("leaves no English in a heatmap with a gap", () => {
    const data = [
      { x: "9 h", y: "lun.", value: 4 },
      { x: "10 h", y: "mar.", value: 0 },
    ];
    const text = render(HeatmapChart, { ...named, data });
    for (const word of ["Moins", "Plus", "Somme", "Aucune donnée"]) expect(text).toContain(word);
    expect(text).not.toMatch(ENGLISH);
  });

  it("leaves no English in a treemap", () => {
    const data = [{ label: "Forfaits", children: [{ label: "Brune", value: 3 }] }];
    const text = render(TreemapChart, { ...named, data });
    expect(text).toContain("Part du tout");
    expect(text).toContain("Brune, Forfaits");
    expect(text).not.toMatch(ENGLISH);
  });

  it("leaves no English in a sankey, and reads a node before its links", () => {
    const data = [{ source: "Pistes", target: "Signés", value: 20 }];
    const text = render(SankeyChart, { ...named, data });
    expect(text).toContain("Pistes20Pistes vers Signés20Signés20");
    expect(text).not.toMatch(ENGLISH);
  });

  it("leaves no English in a radar with a gap", () => {
    const data = [
      { axe: "Budget", note: 4 },
      { axe: "Délai", note: null },
      { axe: "Suivi", note: 7 },
    ];
    const series = [{ key: "note" as const, label: "Note" }];
    const { yLabel: _, ...rest } = named;
    const text = render(RadarChart, { ...rest, data, xKey: "axe" as const, series });
    expect(text).toContain("Aucune donnée");
    expect(text).toContain("Note : début 4, fin 7");
    expect(text).not.toMatch(ENGLISH);
  });

  it("leaves no English in radial bars", () => {
    const data = [
      { label: "janv.", value: 12 },
      { label: "févr.", value: 30 },
    ];
    const text = render(RadialBarChart, { ...named, data });
    expect(text).toContain("De janv. à févr.");
    expect(text).not.toMatch(ENGLISH);
  });

  it("leaves no English in a scatter of unnamed points", () => {
    const data = [
      { h: 4, m: 12, t: null },
      { h: 9, m: 30, t: 5 },
    ];
    const text = render(ScatterChart, {
      ...named,
      data,
      xKey: "h" as const,
      yKey: "m" as const,
      sizeKey: "t" as const,
      xLabel: "Heures",
      yLabel: "Marge",
      sizeLabel: "Taille",
      nameLabel: "Nom",
    });
    expect(text).toContain("De Projet 1 à Projet 2.");
    expect(text).toContain("Aucune donnée");
    expect(text).not.toMatch(ENGLISH);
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
    ["time series", () => render(TimeSeriesChart, { label: "Ventes", labels: FRENCH, data: [] })],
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
    ["funnel", () => render(FunnelChart, { ...named, data: [] })],
    ["waterfall", () => render(WaterfallChart, { ...named, data: [] })],
    ["heatmap", () => render(HeatmapChart, { ...named, data: [] })],
    ["treemap", () => render(TreemapChart, { ...named, data: [] })],
    ["sankey", () => render(SankeyChart, { ...named, data: [] })],
    ["radar", () => render(RadarChart, { labels: FRENCH, data: [], xKey: "axe" as const })],
    ["radial bar", () => render(RadialBarChart, { ...named, data: [] })],
    [
      "scatter",
      () => render(ScatterChart, { ...named, data: [], xKey: "h" as const, yKey: "m" as const }),
    ],
  ])("says so in an empty %s", (_name, draw) => {
    const text = draw();
    expect(text).toContain("Aucune donnée");
    expect(text).not.toMatch(ENGLISH);
  });
});
