/** A sidebar row that isn't a single demo: a full page such as the task app or the deck. */
export type PageLink = { title: string; href: string };

export type Category = { title: string; items: (string | PageLink)[] };
export type Section = { id: string; title: string; categories: Category[] };

/**
 * The site's one order, tokens up to whole screens, and every demo sits in exactly one place or
 * the checks below fail the build.
 */
export const sections: Section[] = [
  {
    id: "foundations",
    title: "Foundations",
    categories: [
      { title: "Tokens", items: ["colors", "theming", "motion"] },
      { title: "Icons", items: ["icon", "sf-symbols"] },
    ],
  },
  {
    id: "components",
    title: "Components",
    categories: [
      {
        title: "Actions",
        items: [
          "button",
          "button-group",
          "copy-button",
          "hold-to-confirm",
          "toggle",
          "toggle-group",
          "theme-toggle",
        ],
      },
      {
        title: "Feedback",
        items: [
          "badge",
          "alert",
          "success-check",
          "progress",
          "spinner",
          "skeleton",
          "sonner",
          "empty",
        ],
      },
      {
        title: "Data display",
        items: [
          "avatar",
          "flag",
          "language-flag",
          "mark",
          "item",
          "tag-chip",
          "kbd",
          "code-block",
          "table",
          "table-view",
        ],
      },
      {
        title: "Layout",
        items: ["card", "separator", "accordion", "collapsible", "scroll-area"],
      },
      {
        title: "Inputs",
        items: [
          "label",
          "field",
          "simple-field",
          "input",
          "input-group",
          "textarea",
          "input-otp",
          "checkbox",
          "radio-group",
          "switch",
          "slider",
          "star-rating-input",
          "tags-input",
          "file-drop-zone",
          "select",
          "native-select",
          "combobox",
          "calendar",
          "date-picker",
        ],
      },
      {
        title: "Overlays",
        items: [
          "tooltip",
          "hover-card",
          "popover",
          "dropdown-menu",
          "context-menu",
          "dialog",
          "alert-dialog",
          "sheet",
          "drawer",
          "command",
          "picker",
        ],
      },
      {
        title: "Navigation",
        items: ["tabs", "segmented", "breadcrumb", "pagination", "toolbar", "sidebar"],
      },
    ],
  },
  {
    id: "effects",
    title: "Effects",
    categories: [
      { title: "Text", items: ["text-effect", "marquee"] },
      {
        title: "Light",
        items: [
          "spotlight",
          "border-beam",
          "magic-card",
          "animated-beam",
          "progressive-blur",
          "shader-gradient",
        ],
      },
      { title: "Reveal", items: ["in-view", "animated-group", "image-reveal"] },
      { title: "Pointer", items: ["magnetic", "interactive-hover-button", "image-comparison"] },
    ],
  },
  {
    id: "charts",
    title: "Charts",
    categories: [
      {
        title: "Cartesian",
        items: [
          "area-chart",
          "line-chart",
          "bar-chart",
          "time-series-chart",
          "funnel-chart",
          "waterfall-chart",
          "heatmap-chart",
          "treemap-chart",
          "sankey-chart",
          "scatter-chart",
        ],
      },
      {
        title: "Radial",
        items: ["donut-chart", "ring-chart", "radial-bar-chart", "radar-chart", "gauge-chart"],
      },
      { title: "Figures", items: ["number-chart", "sparkline", "stat-card"] },
      { title: "Parts", items: ["chart-variants"] },
    ],
  },
  {
    id: "blocks",
    title: "Blocks",
    categories: [
      {
        title: "Chat",
        items: [
          "message",
          "attachment",
          "marker",
          "message-scroller",
          "trace",
          "suggestion",
          "ai-prompt",
          "ai-button",
          "reasoning",
          "confirmation",
          "chat-typing",
          "loading-state",
          "generation-progress",
          "voice-waveform",
        ],
      },
      { title: "App mockups", items: ["chatgpt-window", "claude-window"] },
      { title: "Agents", items: ["agent-avatar", "agent-cast"] },
      {
        title: "Work",
        items: [
          "status-dot",
          "status-badge",
          "status-icon",
          "work-parts",
          "task-list",
          "kanban-board",
          "task-gantt",
          "side-panel",
          "thread",
          "threaded-inbox",
          "triage-queue",
          { title: "Task app", href: "/work" },
        ],
      },
      { title: "Editor", items: ["inline-editor", "rich-editor"] },
      { title: "Layouts", items: ["section-card", "doc-page", "list-page", "dashboard"] },
      { title: "Onboarding", items: [{ title: "Page tour", href: "/onboarding" }] },
      { title: "Slides", items: ["slide-deck", { title: "Deck and presenter", href: "/slides" }] },
      { title: "Canvas", items: ["canvas"] },
    ],
  },
];
