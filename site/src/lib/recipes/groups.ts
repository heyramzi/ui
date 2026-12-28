/** One look of a recipe: a file here, named, and the docs page of the part it stands on. */
export type RecipeVariant = { file: string; title: string; part: string };

/**
 * A finished chart. `note` says when to use it. `effects` names its fill, backdrop or entrance, so
 * the search finds it.
 */
export type Recipe = {
  id: string;
  title: string;
  note: string;
  effects?: string[];
  variants: RecipeVariant[];
};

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
      {
        id: "sign-ups-around-a-launch",
        title: "Sign-ups around a launch",
        note: "Use it when you launched something and want to know if the lift lasted.",
        effects: ["Light reveal"],
        variants: one("launch-signups", "Area", "area-chart"),
      },
      {
        id: "requests-opened-and-closed",
        title: "Requests opened and closed",
        note: "Use it when the team feels behind and you want to see the week it started.",
        effects: ["Dots backdrop"],
        variants: one("open-requests", "Line", "line-chart"),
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
        variants: [
          { file: "team-hours", title: "Bar", part: "bar-chart" },
          { file: "team-hours-area", title: "Area", part: "area-chart" },
        ],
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
      {
        id: "revenue-and-margin",
        title: "Revenue and margin",
        note: "Use it when sales go up and you want to check that profit follows.",
        variants: one("revenue-margin", "Bar and line", "bar-chart"),
      },
      {
        id: "signed-work-against-costs",
        title: "Signed work against costs",
        note: "Use it when you need to know which month runs out of work first.",
        effects: ["Hatch fill"],
        variants: one("income-ahead", "Bar and line", "bar-chart"),
      },
      {
        id: "profit-by-project",
        title: "Profit by project",
        note: "Use it when some projects lose money and you want to see which ones.",
        variants: one("project-profit", "Bar", "bar-chart"),
      },
      {
        id: "cash-in-and-out",
        title: "Cash in and out",
        note: "Use it when the year looks fine but a single month can still empty the account.",
        variants: one("cash-in-out", "Bar and line", "bar-chart"),
      },
      {
        id: "unbilled-hours",
        title: "Unbilled hours by reason",
        note: "Use it when the team is busy and the invoices don't show it.",
        effects: ["Dots fill"],
        variants: one("unbilled-hours", "Bar", "bar-chart"),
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
      {
        id: "revenue-by-plan",
        title: "Revenue by plan",
        note: "Use it when you sell a few plans and want to know which one pays the bills.",
        effects: ["Particles reveal"],
        variants: one("revenue-by-plan", "Donut", "donut-chart"),
      },
    ],
  },
  {
    id: "radar-and-radial",
    title: "Radar and radial",
    recipes: [
      {
        id: "client-feedback",
        title: "Client feedback, 2 years compared",
        note: "Use it when 2 rounds of the same survey have to show what got better and what got worse.",
        variants: one("client-feedback", "Radar", "radar-chart"),
      },
      {
        id: "leads-by-month",
        title: "Leads by month",
        note: "Use it when your year has a quiet season and you want to plan around it.",
        effects: ["Dither fill"],
        variants: one("leads-by-month", "Radial bars", "radial-bar-chart"),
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
    id: "sankey-and-treemap",
    title: "Sankey and treemap",
    recipes: [
      {
        id: "where-leads-end-up",
        title: "Where leads end up",
        note: "Use it when you pick which lead source gets more of your time next year.",
        variants: one("lead-sources", "Sankey", "sankey-chart"),
      },
      {
        id: "revenue-by-service",
        title: "Revenue by service and client",
        note: "Use it when you want to see what you sell most, and who buys it.",
        variants: one("service-revenue", "Treemap", "treemap-chart"),
      },
    ],
  },
  {
    id: "scatter",
    title: "Scatter",
    recipes: [
      {
        id: "hours-against-margin",
        title: "Hours against margin",
        note: "Use it when you suspect a client takes a lot of time and leaves little behind.",
        variants: one("client-value", "Scatter", "scatter-chart"),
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
      {
        id: "new-users-week-by-week",
        title: "New users, week by week",
        note: "Use it when you changed the first week of your product and want proof that it worked.",
        variants: one("coming-back", "Heatmap", "heatmap-chart"),
      },
    ],
  },
];

export const recipesTitle = "Recipes";
export const recipesIntro =
  "Paste a finished chart into your product. Copy its code, or give its prompt to your agent.";

export const recipesDescription = `${recipeGroups.flatMap((group) => group.recipes).length} finished charts with their full code, by chart type, and when to use each one.`;
