import type { ApiProp } from "#lib/ComponentApi.svelte";
import type { ControlValue } from "#lib/playground/controls.js";

/** Lowest, highest and step. For a sample's count: lowest, highest and start. */
export type Range = [number, number, number];

export type Override = {
  /** The part the values land on, by its name in the API table. The first one when unset. */
  part?: string;
  /** What the playground opens on, for a required prop or a livelier start. */
  start?: Record<string, ControlValue>;
  range?: Record<string, Range>;
  /** A closed list for a prop the type leaves open. */
  options?: Record<string, ControlValue[]>;
  /** Props the API table can't show: a bits-ui or HTML one, or a bindable one worth setting. */
  add?: ApiProp[];
  hide?: string[];
  /** Plain names for props whose own name says little. */
  labels?: Record<string, string>;
  /** A choice's options in plain words, by value. `auto` names the one that leaves the prop unset. */
  says?: Record<string, Record<string, string>>;
  order?: string[];
  /** Shows a control only while others have the values it needs. */
  when?: Record<string, (now: Record<string, ControlValue | undefined>) => boolean>;
  /** A chart's made-up rows. */
  sample?: {
    kind:
      | "rows"
      | "dates"
      | "days"
      | "steps"
      | "stages"
      | "changes"
      | "axes"
      | "months"
      | "points"
      | "slices"
      | "rings"
      | "clients"
      | "flows";
    points: Range;
    series?: Range;
    /** Lines over the bars. */
    lines?: Range;
  };
  /** Redraws from scratch on each change, for a part that only plays once. */
  replays?: true;
};

// ========================= SHARED

const bool = (name: string, description?: string): ApiProp => ({
  name,
  type: "boolean",
  default: "false",
  description,
});
const DISABLED = bool("disabled");
const TAG = ["div", "p", "h1", "h2", "h3", "span"];
const alone = (now: Record<string, ControlValue | undefined>) => now["data.series"] === 1;
const paired = (now: Record<string, ControlValue | undefined>) => now["data.series"] === 2;

// ========================= CHARTS

const charts: Record<string, Override> = {
  "area-chart": {
    sample: { kind: "rows", points: [2, 40, 8], series: [1, 6, 2] },
    range: { height: [120, 600, 10], xTicks: [2, 12, 1] },
    order: [
      "stacked",
      "fill",
      "backdrop",
      "reveal",
      "smooth",
      "edgeFade",
      "color",
      "height",
      "xTicks",
    ],
    says: { fill: { auto: "Gradient" }, backdrop: { auto: "None" }, reveal: { auto: "None" } },
    when: { color: alone, stacked: (now) => !alone(now) },
  },
  "line-chart": {
    sample: { kind: "rows", points: [2, 40, 8], series: [1, 6, 2] },
    range: { height: [120, 600, 10], dashFromIndex: [0, 39, 1] },
    options: { dashArray: ["5 4", "2 4", "10 6"] },
    order: [
      "backdrop",
      "reveal",
      "smooth",
      "showMarkers",
      "area",
      "edgeFade",
      "dashFromIndex",
      "dashArray",
      "color",
      "height",
    ],
    says: { backdrop: { auto: "None" }, reveal: { auto: "None" } },
    when: { color: alone, dashArray: (now) => now.dashFromIndex !== undefined },
  },
  "bar-chart": {
    sample: { kind: "rows", points: [2, 24, 6], series: [1, 6, 1], lines: [0, 2, 0] },
    range: { height: [120, 600, 10], leftPadding: [0, 200, 5] },
    order: ["orientation", "fill", "backdrop", "color", "showFigure", "height", "leftPadding"],
    says: { fill: { auto: "Solid" }, backdrop: { auto: "None" } },
    when: {
      color: alone,
      leftPadding: (now) => now.orientation === "horizontal",
      "data.lines": (now) => now.orientation !== "horizontal",
    },
  },
  "funnel-chart": {
    sample: { kind: "stages", points: [2, 7, 5] },
    start: { yLabel: "Deals" },
    range: { height: [160, 600, 10] },
    order: ["yLabel", "xLabel", "label", "orientation", "fill", "reveal", "color", "height"],
    says: { fill: { auto: "Solid" }, reveal: { auto: "None" } },
  },
  "waterfall-chart": {
    sample: { kind: "changes", points: [3, 10, 7] },
    start: { totalLabel: "Balance" },
    range: { height: [160, 600, 10] },
    order: ["totalLabel", "yLabel", "xLabel", "label", "fill", "color", "showFigure", "height"],
    says: { fill: { auto: "Solid" } },
  },
  "heatmap-chart": {
    sample: { kind: "days", points: [28, 364, 182] },
    start: { yLabel: "Tasks" },
    range: { height: [120, 400, 10] },
    order: ["yLabel", "xLabel", "label", "color", "weekStart", "showFigure", "showLegend"],
    labels: { "data.points": "Days", weekStart: "First weekday" },
    says: { weekStart: { 0: "Sunday", 1: "Monday" } },
  },
  "treemap-chart": {
    sample: { kind: "clients", points: [2, 24, 12], series: [1, 5, 3] },
    start: { yLabel: "Revenue" },
    range: { height: [160, 600, 10] },
    order: ["yLabel", "xLabel", "label", "color", "height"],
    labels: { "data.points": "Clients", "data.series": "Groups" },
    when: { color: alone },
  },
  "sankey-chart": {
    sample: { kind: "flows", points: [1, 5, 3] },
    start: { yLabel: "Leads" },
    range: { height: [200, 600, 10] },
    order: ["yLabel", "xLabel", "label", "height"],
    labels: { "data.points": "Sources" },
  },
  "radar-chart": {
    sample: { kind: "axes", points: [3, 10, 6], series: [1, 4, 2] },
    range: { max: [10, 20, 1], height: [220, 600, 10] },
    order: ["color", "max", "showRingValues", "showLegend", "height", "label", "xLabel"],
    labels: { "data.points": "Axes", max: "Outer ring" },
    when: { color: alone, showLegend: (now) => !alone(now) },
  },
  "radial-bar-chart": {
    sample: { kind: "months", points: [3, 12, 12] },
    start: { yLabel: "New leads" },
    range: { max: [80, 200, 10], innerRadius: [0, 0.8, 0.02], height: [220, 600, 10] },
    order: ["yLabel", "xLabel", "label", "fill", "color", "max", "innerRadius", "height"],
    labels: { "data.points": "Bars", max: "End of track" },
    says: { fill: { auto: "Solid" } },
  },
  "scatter-chart": {
    sample: { kind: "points", points: [3, 80, 24], series: [1, 6, 3] },
    start: { xLabel: "Hours", yLabel: "Margin", sizeLabel: "Revenue" },
    range: { height: [200, 600, 10] },
    order: [
      "xLabel",
      "yLabel",
      "sizeLabel",
      "nameLabel",
      "label",
      "backdrop",
      "color",
      "showLegend",
    ],
    labels: { "data.series": "Groups" },
    says: { backdrop: { auto: "None" } },
    when: { color: alone, showLegend: (now) => !alone(now) },
  },
  "time-series-chart": {
    sample: { kind: "dates", points: [7, 180, 60], series: [1, 2, 2] },
    start: { label: "This period", label2: "Previous" },
    range: { height: [120, 600, 10], yMin: [0, 1000, 50] },
    order: [
      "label",
      "label2",
      "backdrop",
      "color",
      "color2",
      "edgeFade",
      "softMax",
      "yMin",
      "height",
    ],
    says: { backdrop: { auto: "None" } },
    when: { label2: paired, color2: paired },
  },
  "donut-chart": {
    sample: { kind: "slices", points: [2, 6, 4] },
    start: { centerLabel: "Visits" },
    range: { height: [120, 480, 10], innerRadius: [0, 95, 5], outerRadius: [40, 200, 5] },
    order: ["centerLabel", "fill", "reveal"],
    says: { fill: { auto: "Solid" }, reveal: { auto: "None" } },
  },
  "ring-chart": {
    sample: { kind: "rings", points: [1, 6, 3] },
    start: { size: 240 },
    range: {
      size: [80, 480, 10],
      strokeWidth: [2, 30, 1],
      ringGap: [0, 20, 1],
      baseInnerRadius: [10, 90, 2],
    },
    order: ["defaultLabel", "fill", "reveal"],
    says: { fill: { auto: "Solid" }, reveal: { auto: "None" } },
    hide: ["minWidth"],
  },
  "gauge-chart": {
    start: { value: 72, label: "Health", size: 200 },
    range: {
      value: [0, 100, 1],
      centerValue: [0, 1000, 1],
      totalNotches: [8, 100, 1],
      spacing: [0, 90, 5],
      notchLengthPercent: [20, 200, 5],
      notchCornerRadius: [0, 10, 0.5],
      startAngle: [0, 360, 5],
      endAngle: [180, 720, 5],
      size: [80, 480, 10],
    },
    order: ["value", "variant", "label", "color", "gradient", "showValue", "prefix", "suffix"],
    // The first 3 are second names for `color`, `gradient` and `label`.
    hide: ["activeFill", "useGradient", "defaultLabel", "minWidth"],
    when: Object.fromEntries(
      ["totalNotches", "spacing", "notchLengthPercent", "notchCornerRadius", "uniformWidth"].map(
        (name) => [name, (now) => now.variant === "gauge"],
      ),
    ),
  },
  "number-chart": {
    start: { label: "MRR", value: 18400, delta: 8.2, direction: "up-good" },
    range: {
      value: [0, 100_000, 100],
      delta: [-50, 50, 0.1],
      deltaThreshold: [0, 5, 0.1],
      share: [0, 1, 0.01],
    },
    order: ["label", "value", "delta", "direction", "size", "caption", "share", "shareLabel"],
    when: {
      shareLabel: (now) => now.share !== undefined,
      color: (now) => now.share !== undefined,
    },
  },
  sparkline: {
    sample: { kind: "steps", points: [3, 90, 14] },
    range: { height: [16, 200, 2] },
    order: ["color", "showLast", "endCap", "smooth", "bare", "height"],
  },
  "stat-card": {
    sample: { kind: "steps", points: [3, 40, 8] },
    start: { label: "Revenue", value: 48200, delta: 12.4, caption: "vs last month" },
    range: {
      value: [0, 100_000, 100],
      delta: [-50, 50, 0.1],
      gaugeValue: [0, 100, 1],
      height: [60, 400, 10],
    },
    order: ["label", "value", "delta", "caption", "variant", "trend", "color"],
    when: {
      gaugeValue: (now) => now.variant === "gauge",
      gaugeLabel: (now) => now.variant === "gauge",
      smooth: (now) => now.variant === "line" || now.variant === "area",
    },
  },
  "chart-variants": {
    sample: { kind: "slices", points: [1, 6, 4] },
    start: { title: "Visits" },
    add: [{ name: "title", type: "string" }],
  },
};

// ========================= EFFECTS

const effects: Record<string, Override> = {
  "text-effect": {
    start: { text: "Every client in one calm place." },
    options: { as: TAG },
    range: { delay: [0, 2000, 50] },
    replays: true,
  },
  marquee: {
    start: { gap: "2.5rem", speed: 30, fade: "12%" },
    add: [bool("paused")],
    options: {
      gap: ["1rem", "2.5rem", "4rem", "6rem"],
      fade: ["0%", "12%", "25%"],
      duration: ["5s", "10s", "20s", "40s"],
    },
    range: { speed: [5, 200, 5], repeat: [2, 10, 1], delay: [0, 5000, 100] },
    order: ["speed", "gap", "fade", "reverse", "vertical", "pauseOnHover", "paused"],
  },
  spotlight: {},
  "border-beam": {
    range: {
      duration: [0.5, 12, 0.1],
      borderRadius: [0, 40, 1],
      brightness: [0, 3, 0.1],
      strength: [0, 1, 0.05],
    },
    order: ["size", "colorVariant", "active", "duration", "strength", "brightness", "bloom"],
  },
  "magic-card": {},
  "animated-beam": {
    start: { fromAnchor: "right", toAnchor: "left" },
    range: { pathWidth: [1, 12, 0.5], delay: [0, 5, 0.1], duration: [0.5, 12, 0.1] },
  },
  "progressive-blur": { range: { intensity: [0, 40, 1] } },
  "shader-gradient": {
    range: {
      cDistance: [1, 10, 0.1],
      rotationZ: [0, 360, 5],
      uSpeed: [0, 2, 0.05],
      uStrength: [0, 10, 0.1],
      uTime: [0, 60, 1],
    },
    labels: {
      cDistance: "Camera distance",
      rotationZ: "Rotation",
      uSpeed: "Speed",
      uStrength: "Wave strength",
      uTime: "Start time",
    },
  },
  "in-view": {
    start: { preset: "slide" },
    options: { as: ["div", "section", "article", "li"] },
    range: { delay: [0, 2000, 50] },
    replays: true,
  },
  "animated-group": {
    start: { preset: "blur-slide", stagger: 70 },
    range: { delay: [0, 2000, 50], stagger: [0, 500, 10] },
    hide: ["as"],
    replays: true,
  },
  "image-reveal": { hide: ["alt"] },
  // An attachment, so it has no props in the API table.
  magnetic: {
    add: [
      {
        name: "intensity",
        type: "number",
        default: "0.6",
        description: "How far the element travels, as a fraction of the pointer offset.",
      },
      {
        name: "range",
        type: "number",
        default: "100",
        description: "Radius the pointer has to be inside, in px.",
      },
      {
        name: "from",
        type: '"self" | "parent"',
        default: '"self"',
        description: "What arms the pull: the element itself, or its parent.",
      },
      { name: "duration", type: "number", description: "Return time, in ms." },
    ],
    range: { intensity: [0, 1, 0.05], range: [20, 400, 10], duration: [0, 2000, 50] },
  },
  "interactive-hover-button": {},
  "image-comparison": {
    add: [{ name: "position", type: "number", default: "50" }],
    range: { position: [0, 100, 1] },
  },
  "theme-toggle": { hide: ["inverted", "isDark"] },
};

// ========================= ATOMS

const atoms: Record<string, Override> = {
  // An icon-only button needs an icon for its child, and the play holds a word.
  button: { order: ["variant", "size", "loading", "disabled"], hide: ["icon"] },
  badge: { order: ["variant", "tone", "size"] },
  switch: { add: [bool("checked"), DISABLED], start: { checked: true } },
  checkbox: { add: [bool("checked"), bool("indeterminate"), DISABLED], start: { checked: true } },
  toggle: { add: [bool("pressed"), DISABLED] },
  slider: {
    add: [
      { name: "value", type: "number" },
      { name: "min", type: "number", default: "0" },
      { name: "max", type: "number", default: "100" },
      { name: "step", type: "number", default: "1" },
      DISABLED,
    ],
    start: { value: 60, thumbLabel: "Volume" },
    range: { value: [0, 200, 1], min: [0, 50, 1], max: [51, 200, 1], step: [1, 50, 1] },
    order: ["value", "min", "max", "step"],
  },
  input: {
    add: [
      { name: "value", type: "string" },
      { name: "placeholder", type: "string" },
      { name: "type", type: "string", default: '"text"' },
      DISABLED,
      bool("readonly"),
    ],
    options: { type: ["text", "email", "number", "password", "search", "url"] },
    start: { placeholder: "Atelier Morel" },
    order: ["size", "type", "value", "placeholder"],
  },
  textarea: {
    add: [
      { name: "value", type: "string" },
      { name: "placeholder", type: "string" },
      { name: "rows", type: "number" },
      DISABLED,
    ],
    start: { placeholder: "What should the client know?" },
    range: { rows: [1, 20, 1] },
  },
  tabs: {
    part: "Tabs.List",
    // The kit's wrapper takes shadcn's `variant` out of the type.
    hide: ["variant"],
    add: [{ name: "loop", type: "boolean", default: "true" }],
  },
  progress: {
    start: { value: 40 },
    add: [{ name: "max", type: "number", default: "100" }],
    range: { value: [0, 100, 1], max: [100, 1000, 10] },
  },
  avatar: { part: "Avatar.Root", hide: ["loadingStatus"] },
  spinner: {},
  kbd: { part: "Kbd.Root" },
  label: {},
  separator: { options: { orientation: ["horizontal", "vertical"] } },
  "status-badge": { start: { tone: "success" }, hide: ["status"], order: ["tone", "dot", "busy"] },
  "status-dot": {
    start: { variant: "progress", progress: 0.5 },
    hide: ["status"],
    range: { progress: [0, 1, 0.05], size: [8, 64, 1] },
    when: { progress: (now) => now.variant === "progress" },
  },
  "language-flag": {
    start: { language: "fr" },
    options: { language: ["en", "fr", "de", "es", "it", "pt"] },
  },
  "loading-state": { range: { startSeconds: [0, 600, 5] } },
  "voice-waveform": { start: { active: true } },
  "star-rating-input": {
    add: [{ name: "value", type: "number", default: "0" }],
    start: { value: 3 },
    range: { value: [0, 10, 1], max: [3, 10, 1] },
  },
  "copy-button": {},
  "chat-typing": { range: { size: [2, 16, 1] } },
  "ai-button": {},
};

export const overrides: Record<string, Override> = { ...charts, ...effects, ...atoms };
