/** One look of a recipe: a file here, named, and the docs page of the part it stands on. */
export type RecipeVariant = { file: string; title: string; part: string };

/** A finished chart. `note` says when to use it. */
export type Recipe = { id: string; title: string; note: string; variants: RecipeVariant[] };

export type RecipeGroup = { id: string; title: string; recipes: Recipe[] };

const one = (file: string, title: string, part: string): RecipeVariant[] => [{ file, title, part }];

/** The recipes page, in order, by chart type. */
export const recipeGroups: RecipeGroup[] = [
  {
    id: "area-and-line",
    title: "Area and line",
    recipes: [
      {
        id: "revenue-against-target",
        title: "Revenue against target",
        note: "Use it when you judge each month against a number you agreed on.",
        variants: [
          { file: "target-area", title: "Area", part: "area-chart" },
          { file: "target-line", title: "Line", part: "line-chart" },
          { file: "target-bar", title: "Bar", part: "bar-chart" },
        ],
      },
      {
        id: "this-year-against-last",
        title: "This year against last year",
        note: "Use it when a busy month only means something next to the same month a year ago.",
        variants: [
          { file: "last-year-line", title: "Line", part: "line-chart" },
          { file: "last-year-area", title: "Area", part: "area-chart" },
        ],
      },
      {
        id: "daily-hours-with-one-spike",
        title: "Daily hours with one spike",
        note: "Use it when one wild day would flatten every normal day around it.",
        variants: one("daily-outlier", "Time series", "time-series-chart"),
      },
    ],
  },
  {
    id: "bar",
    title: "Bar",
    recipes: [
      {
        id: "hours-by-team",
        title: "Hours by team",
        note: "Use it when people ask for the total and then ask who it came from.",
        variants: one("team-hours", "Bar", "bar-chart"),
      },
      {
        id: "revenue-by-client",
        title: "Revenue by client",
        note: "Use it when you want to see how much you depend on your biggest client.",
        variants: one("client-ranking", "Bar", "bar-chart"),
      },
      {
        id: "late-invoices-by-age",
        title: "Late invoices by age",
        note: "Use it when someone has to pick which invoice to chase first.",
        variants: one("invoice-ageing", "Bar", "bar-chart"),
      },
    ],
  },
  {
    id: "donut-ring-and-gauge",
    title: "Donut, ring and gauge",
    recipes: [
      {
        id: "where-the-hours-went",
        title: "Where the hours went",
        note: "Use it when a month splits into 3 to 5 kinds of work.",
        variants: one("hours-split", "Donut", "donut-chart"),
      },
      {
        id: "retainer-hours-used",
        title: "Retainer hours used",
        note: "Use it when several clients each have their own limit and one is about to pass it.",
        variants: one("retainer-rings", "Ring", "ring-chart"),
      },
      {
        id: "team-capacity",
        title: "Team capacity this week",
        note: "Use it when the question is whether the team can take one more project.",
        variants: one("team-capacity", "Gauge", "gauge-chart"),
      },
    ],
  },
  {
    id: "figures",
    title: "Figures",
    recipes: [
      {
        id: "headline-over-a-chart",
        title: "Invoiced total over its trend",
        note: "Use it when one number leads the page and the chart only shows where it's heading.",
        variants: [
          { file: "invoiced-area", title: "Area", part: "stat-card" },
          { file: "invoiced-line", title: "Line", part: "stat-card" },
          { file: "invoiced-bar", title: "Bar", part: "stat-card" },
        ],
      },
      {
        id: "budget-used-by-project",
        title: "Budget used by project",
        note: "Use it when a spent amount needs its budget beside it to mean anything.",
        variants: one("budget-used", "Number", "number-chart"),
      },
    ],
  },
  {
    id: "sparkline",
    title: "Sparkline",
    recipes: [
      {
        id: "numbers-in-a-strip",
        title: "4 numbers in one strip",
        note: "Use it at the top of a page, where the numbers introduce the work under them.",
        variants: one("metric-strip", "Sparkline", "sparkline"),
      },
      {
        id: "clients-with-a-trend",
        title: "Clients with a trend in each row",
        note: "Use it when a list has a number on every row and the direction matters more.",
        variants: one("client-table", "Sparkline", "sparkline"),
      },
    ],
  },
  {
    id: "funnel-and-waterfall",
    title: "Funnel and waterfall",
    recipes: [
      {
        id: "where-deals-stop",
        title: "Where deals stop",
        note: "Use it when you want the weakest step of the pipeline to stand out by itself.",
        variants: one("pipeline-leak", "Funnel", "funnel-chart"),
      },
      {
        id: "margin-on-one-project",
        title: "Margin on one project",
        note: "Use it after a project ends, to show what ate the price you quoted.",
        variants: one("project-margin", "Waterfall", "waterfall-chart"),
      },
    ],
  },
  {
    id: "heatmap",
    title: "Heatmap",
    recipes: [
      {
        id: "bookings-by-person",
        title: "Bookings by person and week",
        note: "Use it when you plan work and need to find the person with room in a given week.",
        variants: one("team-load", "Heatmap", "heatmap-chart"),
      },
    ],
  },
];

export const recipesTitle = "Recipes";
export const recipesIntro =
  "Paste a finished chart into your product. Copy its code, or give its prompt to your agent.";

export const recipesDescription = `${recipeGroups.flatMap((group) => group.recipes).length} finished charts with their full code, by chart type, and when to use each one.`;
