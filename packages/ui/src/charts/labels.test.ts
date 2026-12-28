import { flushSync, mount, unmount, type Component } from "svelte";
import { afterEach, describe, expect, it } from "vite-plus/test";
import FunnelChart from "#src/charts/funnel-chart.svelte";
import HeatmapChart from "#src/charts/heatmap-chart.svelte";
import { chartLabels, DEFAULT_CHART_LABELS, type ChartLabels } from "#src/charts/labels.js";
import SankeyChart from "#src/charts/sankey-chart.svelte";
import TreemapChart from "#src/charts/treemap-chart.svelte";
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
  shareOf: (name) => `Part de ${name}`,
  flow: (source, target) => `${source} vers ${target}`,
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
  /\b(no data|less|more|total|share|first|last|low|high|to|none|chart|kept|value|stage|step|day|cell)\b/i;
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

  it.each([
    ["funnel", () => render(FunnelChart, { ...named, data: [] })],
    ["waterfall", () => render(WaterfallChart, { ...named, data: [] })],
    ["heatmap", () => render(HeatmapChart, { ...named, data: [] })],
    ["treemap", () => render(TreemapChart, { ...named, data: [] })],
    ["sankey", () => render(SankeyChart, { ...named, data: [] })],
  ])("says so in an empty %s", (_name, draw) => {
    const text = draw();
    expect(text).toContain("Aucune donnée");
    expect(text).not.toMatch(ENGLISH);
  });
});
