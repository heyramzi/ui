import type { Guide } from "#lib/guides/types.js";

const names = `<script lang="ts">
  import { Button } from "@heyramzi/ui/shadcn/button";
  import * as Field from "@heyramzi/ui/shadcn/field";
  import { Input } from "@heyramzi/ui/shadcn/input";
</script>

<Field.Field>
  <Field.Label for="email">Email</Field.Label>
  <Input id="email" type="email" autocomplete="email" />
</Field.Field>

<Button icon variant="ghost" aria-label="Close invoice 204">
  <span aria-hidden="true">×</span>
</Button>`;

const donut = `<script lang="ts">
  import { DonutChart, Legend } from "@heyramzi/ui/charts";

  const data = [
    { source: "Direct", visits: 4200, color: "var(--chart-1)" },
    { source: "Search", visits: 3100, color: "var(--chart-2)" },
    { source: "Email", visits: 900, color: "var(--chart-3)" },
  ];
</script>

<DonutChart
  {data}
  valueKey="visits"
  labelKey="source"
  colorKey="color"
  centerLabel="Visits"
/>
<Legend
  items={data.map((d) => ({ label: d.source, value: d.visits, color: d.color }))}
  showValue
/>`;

const words = `import type { ChartLabels } from "@heyramzi/ui/charts";

export const french: ChartLabels = {
  chart: "graphique",
  noData: "Aucune donnée",
  range: (first, last) => \`De \${first} à \${last}\`,
  trend: ({ name, first, last, low, high }) =>
    \`\${name} : début \${first}, fin \${last}, minimum \${low}, maximum \${high}.\`,
  emptySeries: (name) => \`\${name} : aucune donnée.\`,
  total: "Total",
  less: "Moins",
  more: "Plus",
  shareOfFirst: "Part du départ",
  keptFrom: (stage) => \`Conservé depuis \${stage}\`,
  noChange: "aucun",
  shareOfTotal: "Part du total",
  shareOf: (name) => \`Part de \${name}\`,
  flow: (source, target) => \`\${source} vers \${target}\`,
  point: (n) => \`Point \${n}\`,
};`;

const translated = `<script lang="ts">
  import { FunnelChart } from "@heyramzi/ui/charts";
  import { french } from "#lib/chart-words.js";

  const data = [
    { label: "Visites", value: 1200 },
    { label: "Essais", value: 340 },
    { label: "Clients", value: 85 },
  ];
</script>

<FunnelChart
  {data}
  label="Ventes de mars"
  xLabel="Étape"
  yLabel="Personnes"
  formatValue={(v) => v.toLocaleString("fr-FR")}
  labels={french}
/>`;

export default {
  sections: [
    {
      id: "keyboard",
      title: "Keyboard",
      body: [
        "These keys work the same way across the kit.",
        {
          keys: [
            { keys: ["Tab", "Shift+Tab"], does: "Moves to the next or previous control." },
            {
              keys: ["Enter", "Space"],
              does: "Presses the button, opens the menu or picks the option.",
            },
            {
              keys: ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"],
              does: "Moves inside a group, like menu rows, tabs or the points of a chart.",
            },
            { keys: ["Home", "End"], does: "Jumps to the first or last one in the group." },
            { keys: ["Esc"], does: "Closes what's open and returns focus to its button." },
          ],
        },
        "A component's page lists its own keys, like the [dropdown menu](/components/dropdown-menu#accessibility) and the [kanban board](/components/kanban-board#accessibility).",
      ],
    },
    {
      id: "focus",
      title: "Focus",
      body: [
        {
          list: [
            "Controls draw a ring in your brand colour when the keyboard reaches them. A mouse click on a button doesn't show it.",
            "Dialogs, sheets and popovers hold focus while they're open, then give it back to the button that opened them.",
            "Windows high contrast mode drops shadows, so the kit draws real outlines there.",
          ],
        },
        "These 2 classes draw the same ring on a control of your own.",
        {
          code: '<a href="/invoices" class="focus-visible:shadow-(--ring-focus) focus-visible:outline-hidden">\n  Invoices\n</a>',
          lang: "svelte",
        },
      ],
    },
    {
      id: "motion",
      title: "Reduced motion",
      body: [
        "Some people ask their system for less motion. For them, `tokens.css` cuts every CSS animation and transition on the page to almost nothing, your own CSS included. Charts draw in place and numbers skip the count.",
        "It can't reach motion you run from JavaScript. Check `prefersReducedMotion.current` from `svelte/motion` before you start it.",
      ],
    },
    {
      id: "contrast",
      title: "Contrast",
      body: [
        "Text and muted text clear 4.5:1 on a card and on the page, in light and dark, as long as you keep the default theme. The edge of a field and all 6 chart colours clear 3:1 on a card.",
        "Our gallery tests run axe on every page of this site at 2 widths, in light and dark, against WCAG 2.2 AA. They can't test your brand colours, so check those yourself.",
      ],
    },
    {
      id: "charts",
      title: "Charts",
      body: [
        "A picture says nothing to a screen reader, so most charts say the same thing in words.",
        {
          list: [
            "The `label` you pass names the plot. A summary follows it with the range and each series' first, last, lowest and highest value.",
            "The arrow keys step through the points. The tooltip follows, and a screen reader hears the point.",
            "A hidden table lists every value for a screen reader to browse.",
          ],
        },
        "Donut, ring and gauge charts work differently. A donut is a single image with a name and one figure, so a screen reader doesn't hear its slices. Put a legend beside a donut to list them.",
        { code: donut, lang: "svelte" },
      ],
    },
    {
      id: "your-app",
      title: "Your side of the work",
      body: [
        "You know what your screen is about, so these are yours to do.",
        {
          list: [
            "Name every icon button with `aria-label`, and say what it acts on.",
            "Tie a label to every field. The label's `for` has to match the field's `id`.",
            'Give every chart a `label`. Without one it gets a generic name like "Bar chart".',
            "Give each dialog and sheet a title. A screen reader reads it when the dialog opens.",
            "Repeat anything important outside its tooltip, because touch never opens one.",
            "Set `lang` on the `html` element and keep your headings in order.",
            "Check the contrast of your brand colours, on the button and as link text.",
          ],
        },
        { code: names, lang: "svelte" },
      ],
    },
    {
      id: "translate",
      title: "Translate a chart",
      body: [
        "A chart writes a few words itself, on screen and for a screen reader. They're in English until you pass `labels`.",
        "Write the words once per language. Your type check fails if you miss one, because the type lists them all.",
        { code: words, lang: "typescript", title: "src/lib/chart-words.ts" },
        "Then pass them to the chart, with its name and its column names.",
        { code: translated, lang: "svelte" },
        'To change one word only, pass that word: `labels={{ noData: "Nothing yet" }}`.',
        "The funnel, waterfall, heatmap, treemap, sankey, radar, radial bar and scatter charts take `labels`. The area, line, bar, time series and donut charts don't yet, so the words they speak stay in English.",
      ],
    },
  ],
} satisfies Guide;
