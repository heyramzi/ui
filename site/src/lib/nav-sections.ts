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
          "copy-button",
          "hold-to-confirm",
          "toggle",
          "toggle-group",
          "filter-chip",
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
          "tag-chip",
          "kbd",
          "code-block",
          "list-row",
          "table",
          "table-view",
          "contact-sheet",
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
          "pointer-menu",
          "dialog",
          "alert-dialog",
          "sheet",
          "command",
          "picker",
          "filter-facets",
        ],
      },
      {
        title: "Navigation",
        items: ["tabs", "segmented", "breadcrumb", "sidebar"],
      },
    ],
  },
  {
    id: "effects",
    title: "Effects",
    categories: [
      { title: "Text", items: ["marquee"] },
      {
        title: "Light",
        items: ["spotlight", "border-beam", "magic-card", "animated-beam"],
      },
      { title: "Reveal", items: ["in-view"] },
      { title: "Pointer", items: ["interactive-hover-button", "image-comparison"] },
    ],
  },
  {
    id: "charts",
    title: "Charts",
    categories: [
      {
        title: "Cartesian",
        items: ["area-chart", "line-chart", "bar-chart"],
      },
      {
        title: "Radial",
        items: ["donut-chart", "ring-chart", "gauge-chart"],
      },
      { title: "Figures", items: ["number-chart", "sparkline"] },
      { title: "Parts", items: ["legend"] },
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
          "message-scroller",
          "trace",
          "suggestion",
          "ai-prompt",
          "ai-button",
          "confirmation",
          "chat-typing",
          "generation-progress",
          "voice-waveform",
        ],
      },
      { title: "App mockups", items: ["chatgpt-window"] },
      { title: "Agents", items: ["agent-avatar"] },
      {
        title: "Work",
        items: [
          "status-dot",
          "status-badge",
          "status-icon",
          "work-parts",
          "task-list",
          "task-library",
          "kanban-board",
          "task-gantt",
          "workload-view",
          "side-panel",
          "thread",
          "threaded-inbox",
          { title: "Task app", href: "/work" },
        ],
      },
      { title: "Editor", items: ["inline-editor", "rich-editor"] },
      {
        title: "Layouts",
        items: ["section-card", "doc-page", "list-page", "queue-rail", "dashboard"],
      },
      { title: "Onboarding", items: [{ title: "Page tour", href: "/onboarding" }] },
      { title: "Slides", items: ["slide-deck", { title: "Deck and presenter", href: "/slides" }] },
      { title: "Canvas", items: ["canvas"] },
    ],
  },
];
