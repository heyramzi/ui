import type { Card } from "#lib/nav.js";

/** Title, icon, blurb and preview height for each written demo in `demos/`, keyed by slug. */
export type Meta = Omit<Card, "slug" | "section" | "category" | "demo">;

export const meta: Record<string, Meta> = {
  colors: {
    title: "Colors",
    icon: "brand",
    description: "The colour tokens the kit reads, in the current theme.",
    height: 520,
  },
  theming: {
    title: "Theming",
    icon: "brand",
    description: "One brand colour restyles every component on the page.",
    height: 300,
  },
  icon: {
    title: "Icon",
    icon: "sparkles",
    description: "Five sizes, three weights and one glyph for each meaning.",
    height: 900,
  },
  "sf-symbols": {
    title: "SF Symbols",
    icon: "sparkles",
    description: "Apple's real symbols by name, beside text, and at their own size.",
    height: 1400,
  },
  flag: {
    title: "Flag",
    icon: "tag",
    description: "A country's flag from its ISO code, sized to the text beside it.",
    height: 520,
  },
  "language-flag": {
    title: "Language flag",
    icon: "tag",
    description: "A small flag for a language code, with an optional label.",
    height: 160,
  },
  mark: {
    title: "Mark",
    icon: "brand",
    description: "A brand logo at glyph size that falls back to the initial.",
    height: 240,
  },
  "file-drop-zone": {
    title: "File drop zone",
    icon: "form",
    description: "A box to drop, paste or choose files. It says which ones it can't take, and why.",
    height: 2100,
  },
  "star-rating-input": {
    title: "Star rating input",
    icon: "form",
    description: "Five stars to give a rating, or to read one back.",
    height: 820,
  },
  "shader-gradient": {
    title: "Shader gradient",
    icon: "sparkles",
    description: "A moving blend of 3 colours that fills its box.",
    height: 960,
  },
  "interactive-hover-button": {
    title: "Interactive hover button",
    icon: "click",
    description: "A call-to-action button with a spinning edge and a fill that swells on hover.",
    height: 1200,
  },
  suggestion: {
    title: "Suggestion",
    icon: "prompt",
    description: "Ready-made questions that fill the box when you click one.",
    height: 900,
  },
  "ai-button": {
    title: "AI button",
    icon: "sparkles",
    description: "A button that asks a model, waits for it and says when it's done.",
    height: 700,
  },
  "generation-progress": {
    title: "Generation progress",
    icon: "thinking",
    description: "A progress strip for a long generation, with steps, timer and a failed state.",
    height: 260,
  },
  "inline-editor": {
    title: "Inline editor",
    icon: "editor",
    description: "A small text field that opens in place, with marks, lists and your own toolbar.",
    height: 300,
  },
  "list-page": {
    title: "List page",
    icon: "list",
    description: "A toolbar with search and filters over a list and detail split.",
    height: 520,
  },
  "area-chart": {
    title: "Area chart",
    icon: "area",
    description: "Stacked or layered areas with a crosshair, soft edges and an entrance sweep.",
    height: 380,
  },
  "line-chart": {
    title: "Line chart",
    icon: "line",
    description:
      "Multi-series lines with markers and a dashed tail for the period still in progress.",
    height: 380,
  },
  "bar-chart": {
    title: "Bar chart",
    icon: "bar",
    description:
      "Vertical or horizontal bars, stacked series, and lines on the same or a second axis.",
    height: 380,
  },
  "funnel-chart": {
    title: "Funnel chart",
    icon: "funnel",
    description: "Stages joined by smooth curves, each with its value and its share of the first.",
    height: 690,
  },
  "waterfall-chart": {
    title: "Waterfall chart",
    icon: "waterfall",
    description: "How one total becomes the next, a bar for each rise and fall in between.",
    height: 450,
  },
  "heatmap-chart": {
    title: "Heatmap chart",
    icon: "heatmap",
    description: "A year of days or an x by y grid, in shades mixed from one colour.",
    height: 640,
  },
  "treemap-chart": {
    title: "Treemap chart",
    icon: "treemap",
    description: "Tiles sized by value, in a list or in groups, each named where the name fits.",
    height: 480,
  },
  "sankey-chart": {
    title: "Sankey chart",
    icon: "sankey",
    description: "What flows from where to where, with the whole path lit on hover.",
    height: 500,
  },
  "radar-chart": {
    title: "Radar chart",
    icon: "radar",
    description: "A few shapes over 3 to 10 axes, to compare profiles at a glance.",
    height: 480,
  },
  "radial-bar-chart": {
    title: "Radial bar chart",
    icon: "radialbar",
    description:
      "One bar per category round a centre, all on one scale. For a few measures that each have a goal of their own, RingChart reads better.",
    height: 460,
  },
  "scatter-chart": {
    title: "Scatter chart",
    icon: "scatter",
    description: "Points on 2 number axes, as bubbles when a third value sets their size.",
    height: 480,
  },
  "donut-chart": {
    title: "Donut chart",
    icon: "pie",
    description:
      "A sweeping donut that shows the hovered slice in the middle, paired with a legend.",
    height: 340,
  },
  "ring-chart": {
    title: "Ring chart",
    icon: "ring",
    description: "Concentric progress rings with a hover glow and a counting center value.",
    height: 340,
  },
  "gauge-chart": {
    title: "Gauge chart",
    icon: "gauge",
    description: "A notched arc or a continuous ring, one number in the middle.",
    height: 300,
  },
  sparkline: {
    title: "Sparkline",
    icon: "activity",
    description: "A tiny trend line for tables and cards, with a dot on the latest value.",
    height: 240,
  },
  "stat-card": {
    title: "Stat card",
    icon: "dashboard",
    description: "A headline number that counts up, a trend pill and a chart in one card.",
    height: 360,
  },
  "number-chart": {
    title: "Number chart",
    icon: "hash",
    description: "A big figure with a delta that knows whether up is good news.",
    height: 240,
  },
  dashboard: {
    title: "Dashboard",
    icon: "dashboard",
    description: "A named section, number cards with a trend behind them, and panels in a row.",
    height: 560,
  },
  "chart-variants": {
    title: "Chart parts",
    icon: "dashboard",
    description:
      "The legend, the sparkline, number and stat card variants, the center-value gauge and the five chart tokens.",
    height: 1200,
  },
  "time-series-chart": {
    title: "Time series chart",
    icon: "spline",
    description: "Dates on the x axis, a comparison line and a crosshair tooltip.",
    height: 420,
  },
  button: {
    title: "Button",
    icon: "click",
    description: "The button comes in 6 variants and 3 sizes. Each size has an icon-only form.",
    height: 1240,
  },
  badge: {
    title: "Badge",
    icon: "tag",
    description: "A small label for a fact, in 4 variants, 6 tones and 2 sizes.",
    height: 1200,
  },
  progress: {
    title: "Progress",
    icon: "gauge",
    description: "A bar that shows how much is done, or that work is running with no known end.",
    height: 1200,
  },
  spinner: {
    title: "Spinner",
    icon: "ring",
    description: "A turning ring for a short wait, at the 5 icon sizes.",
    height: 1200,
  },
  sonner: {
    title: "Sonner",
    icon: "square",
    description: "A toast that says what a click just did, in 6 types.",
    height: 1500,
  },
  skeleton: {
    title: "Skeleton",
    icon: "square",
    description: "Grey shapes that hold the place of content while it loads.",
    height: 900,
  },
  kbd: {
    title: "Kbd",
    icon: "type",
    description: "A key cap for a shortcut, in 2 sizes, alone or as a group of keys.",
    height: 1200,
  },
  "scroll-area": {
    title: "Scroll area",
    icon: "square",
    description: "A box that scrolls with our own thin bar, down, across or both ways.",
    height: 1600,
  },
  label: {
    title: "Label",
    icon: "form",
    description: "The name of a field or a switch. Click it and the control takes the focus.",
    height: 1300,
  },
  input: {
    title: "Input",
    icon: "form",
    description: "A one-line field for text, numbers, a search, a password or a file.",
    height: 2300,
  },
  textarea: {
    title: "Textarea",
    icon: "form",
    description: "A field for a sentence or more, which grows as you type.",
    height: 1600,
  },
  "input-group": {
    title: "Input group",
    icon: "form",
    description: "A field with an icon, a unit or a button inside its edge.",
    height: 1700,
  },
  "input-otp": {
    title: "Input OTP",
    icon: "form",
    description: "One box for each character of a code, over one real field.",
    height: 1480,
  },
  checkbox: {
    title: "Checkbox",
    icon: "form",
    description: "A box to tick, alone or in a list where any number can be on.",
    height: 1300,
  },
  "radio-group": {
    title: "Radio group",
    icon: "form",
    description: "A few choices in view, where picking one drops the last.",
    height: 1400,
  },
  switch: {
    title: "Switch",
    icon: "form",
    description: "Turns one setting on or off, and the change happens at once.",
    height: 1300,
  },
  slider: {
    title: "Slider",
    icon: "form",
    description: "A thumb to drag along a line, to pick a number or a range.",
    height: 1100,
  },
  sidebar: {
    title: "Sidebar",
    icon: "sidepanel",
    description: "An app's side rail: header, grouped menu, badges and a footer, beside the page.",
    height: 440,
  },
  card: {
    title: "Card",
    icon: "square",
    description: "A surface that holds one thing, with a title, content and buttons.",
    height: 1700,
  },
  alert: {
    title: "Alert",
    icon: "square",
    description: "A message that stays on the page, for a note, a warning or an error.",
    height: 1300,
  },
  empty: {
    title: "Empty",
    icon: "square",
    description: "What a list or a page shows when there is nothing in it yet.",
    height: 1900,
  },
  item: {
    title: "Item",
    icon: "list",
    description: "A row with a picture, a title, a text and buttons, or one big link.",
    height: 1500,
  },
  tabs: {
    title: "Tabs",
    icon: "tabs",
    description: "A row of tabs that shows one part of a page at a time.",
    height: 780,
  },
  segmented: {
    title: "Segmented control",
    icon: "tabs",
    description: "Tabs, a filter or links in one row, with a pill that slides to the one you pick.",
    height: 1100,
  },
  picker: {
    title: "Picker",
    icon: "select",
    description: "A small button that shows a value and opens a list to change it.",
    height: 900,
  },
  toolbar: {
    title: "Toolbar",
    icon: "list",
    description:
      "The list-page toolbar row for a pane. Wide, search, tabs and the view switch sit inline. Narrower, tabs and views fold into a picker, then search into an icon. The row never wraps, and the action always stays in view.",
    height: 1300,
  },
  "copy-button": {
    title: "Copy button",
    icon: "click",
    description: "An icon or a chip that copies a value, then shows a check or a cross.",
    height: 680,
  },
  toggle: {
    title: "Toggle",
    icon: "click",
    description: "A button that stays pressed, in 2 variants and 3 sizes.",
    height: 640,
  },
  "toggle-group": {
    title: "Toggle group",
    icon: "click",
    description: "A set of toggles that picks one choice or several.",
    height: 760,
  },
  "success-check": {
    title: "Success check",
    icon: "activity",
    description: "A check that draws itself once, when something worked.",
    height: 520,
  },
  breadcrumb: {
    title: "Breadcrumb",
    icon: "move",
    description: "The path to the page you're on. Each step but the last is a link.",
    height: 820,
  },
  pagination: {
    title: "Pagination",
    icon: "hash",
    description: "The numbers under a long list, to go from one page to the next.",
    height: 820,
  },
  "hold-to-confirm": {
    title: "Hold to confirm",
    icon: "click",
    description: "A button you keep pressed for a moment, so nothing is deleted by a slip.",
    height: 780,
  },
  field: {
    title: "Field",
    icon: "form",
    description: "The parts of a form row: a label, a control, a hint, an error, a group.",
    height: 2300,
  },
  "simple-field": {
    title: "Simple field",
    icon: "form",
    description: "A label, a hint or an error, and the control, with the message linked to it.",
    height: 1500,
  },
  "context-menu": {
    title: "Context menu",
    icon: "click",
    description: "A menu that opens where you right-click, or where you press and hold.",
    height: 1300,
  },
  "alert-dialog": {
    title: "Alert dialog",
    icon: "dialog",
    description: "A question the person has to answer before they go on.",
    height: 620,
  },
  dialog: {
    title: "Dialog",
    icon: "dialog",
    description: "A window over the page, for one short job.",
    height: 820,
  },
  select: {
    title: "Select",
    icon: "select",
    description: "A field that opens a list, to pick one choice.",
    height: 1400,
  },
  "native-select": {
    title: "Native select",
    icon: "select",
    description:
      "The browser's own select, styled like the kit's fields. Phones open their own picker.",
    height: 1030,
  },
  tooltip: {
    title: "Tooltip",
    icon: "dialog",
    description: "A short hint that names a control when you point at it or tab to it.",
    height: 1100,
  },
  "hover-card": {
    title: "Hover card",
    icon: "dialog",
    description: "A preview of what a link opens, shown while you point at it.",
    height: 800,
  },
  popover: {
    title: "Popover",
    icon: "dialog",
    description: "A small panel a button opens, for details, a short form or a few settings.",
    height: 1000,
  },
  "dropdown-menu": {
    title: "Dropdown menu",
    icon: "select",
    description: "A list of actions a button opens. The arrow keys move and Enter picks.",
    height: 1300,
  },
  drawer: {
    title: "Drawer",
    icon: "sidepanel",
    description: "A panel for a phone that a thumb can drag shut.",
    height: 560,
  },
  sheet: {
    title: "Sheet",
    icon: "sidepanel",
    description: "A panel that slides in from an edge, over the page.",
    height: 680,
  },
  command: {
    title: "Command",
    icon: "select",
    description: "A search field and its list, to find a page or run something.",
    height: 1500,
  },
  combobox: {
    title: "Combobox",
    icon: "select",
    description: "A field that opens a list you can search, for when the list is long.",
    height: 920,
  },
  calendar: {
    title: "Calendar",
    icon: "select",
    description: "A month of days, to pick one or several.",
    height: 3500,
  },
  "date-picker": {
    title: "Date picker",
    icon: "select",
    description: "A field that opens a calendar and shows the picked date in words.",
    height: 920,
  },
  accordion: {
    title: "Accordion",
    icon: "accordion",
    description: "A list of questions or settings that open in place, one at a time or several.",
    height: 1500,
  },
  collapsible: {
    title: "Collapsible",
    icon: "accordion",
    description: "One part of a page that hides until you ask for it.",
    height: 1200,
  },
  separator: {
    title: "Separator",
    icon: "square",
    description: "A thin line between two things, across or upright.",
    height: 1100,
  },
  avatar: {
    title: "Avatar",
    icon: "avataricon",
    description: "A person's photo or initials, at 4 sizes, alone or in a group.",
    height: 1200,
  },
  marquee: {
    title: "Marquee",
    icon: "move",
    description:
      "An endless strip of names or logos, or a line of text that scrolls only when it's too long.",
    height: 900,
  },
  "border-beam": {
    title: "Border beam",
    icon: "sparkles",
    description: "A light that travels around a card's edge.",
    height: 1180,
  },
  "text-effect": {
    title: "Text effect",
    icon: "type",
    description: "A line of text whose words arrive one after another.",
    height: 560,
  },
  spotlight: {
    title: "Spotlight",
    icon: "spotlight",
    description: "A soft light that comes on over a dark hero when the page opens.",
    height: 370,
  },
  "magic-card": {
    title: "Magic card",
    icon: "spotlight",
    description: "A card whose edge lights up under the pointer.",
    height: 480,
  },
  "theme-toggle": {
    title: "Theme toggle",
    icon: "click",
    description:
      "A sun, moon and monitor button, or a sliding pill, that wipes the new theme out from the click.",
    height: 720,
  },
  "image-comparison": {
    title: "Image comparison",
    icon: "compare",
    description:
      "A wipe handle between before and after, with a bindable position, badges over each side, picture sources and an opening hint sweep.",
    height: 2200,
  },
  "animated-beam": {
    title: "Animated beam",
    icon: "beam",
    description: "A light that runs along a line from one box to another.",
    height: 450,
  },
  "animated-group": {
    title: "Animated group",
    icon: "animate",
    description: "A list or a grid whose items arrive one after another.",
    height: 320,
  },
  "image-reveal": {
    title: "Image reveal",
    icon: "reveal",
    description: "A photo that comes through a wave of tiles as it arrives.",
    height: 620,
  },
  "kanban-board": {
    title: "Kanban board",
    icon: "kanban",
    description: "Drag cards between lanes, by mouse or by keyboard.",
    height: 440,
  },
  "task-list": {
    title: "Task list",
    icon: "list",
    description:
      "Tasks sit in status groups that fold, and you drag a row from one group to another.",
    height: 440,
  },
  "task-gantt": {
    title: "Gantt",
    icon: "gantt",
    description: "Bars you drag and resize by the day, with arrows between tasks.",
    height: 440,
  },
  "status-badge": {
    title: "Status badge",
    icon: "tag",
    description:
      "One chip for a status: a word, a colour, and a shape or an icon that reads without the colour.",
    height: 820,
  },
  "status-dot": {
    title: "Status dot",
    icon: "dot",
    description: "One small shape for a status: open, dashed, part done, filled, done or stopped.",
    height: 860,
  },
  "status-icon": {
    title: "Status icon",
    icon: "statusicon",
    description:
      "A status's icon from your list, or the Status dot's shape when the list has none.",
    height: 800,
  },
  thread: {
    title: "Thread",
    icon: "conversation",
    description:
      "One comment thread for any subject: replies, person and agent authors, resolve, a canvas pin and labels you can translate.",
    height: 640,
  },
  "threaded-inbox": {
    title: "Threaded inbox",
    icon: "inbox",
    description:
      "One thread per task, project or doc, with filters, j and k to move, u to read, h to snooze and the agent's ask pinned on top.",
    height: 640,
  },
  "triage-queue": {
    title: "Triage queue",
    icon: "inbox",
    description:
      "Plan, Task and Queue: an email with the plan the model proposes, the task a settled email became, and the list around them.",
    height: 640,
  },
  "agent-avatar": {
    title: "Agent avatar",
    icon: "avatar",
    description: "A bot face in 18 shapes, with hats and glasses.",
    height: 260,
  },
  "agent-cast": {
    title: "Agent cast",
    icon: "cast",
    description: "The full cast on one card, ready to pick.",
    height: 300,
  },
  canvas: {
    title: "Canvas",
    icon: "move",
    description: "A board for cards, arrows, shapes and freehand pen strokes.",
    height: 460,
  },
  "slide-deck": {
    title: "Slide deck",
    icon: "deck",
    description: "A deck with reveals, overview and print, on a canvas that scales.",
    height: 380,
  },
  "ai-prompt": {
    title: "Prompt input",
    icon: "prompt",
    description: "The box you write to an agent in, with its send and stop button.",
    height: 1900,
  },
  "chatgpt-window": {
    title: "ChatGPT window",
    icon: "prompt",
    description:
      "A picture of a ChatGPT conversation that calls your connector, for a product page.",
    height: 620,
  },
  "claude-window": {
    title: "Claude window",
    icon: "prompt",
    description:
      "A picture of a Claude conversation that calls your connector, for a product page.",
    height: 620,
  },
  message: {
    title: "Message",
    icon: "conversation",
    description:
      "One turn in a chat: who said it, the bubble with the words, and a line under it for what happened next.",
    height: 1700,
  },
  trace: {
    title: "Trace",
    icon: "conversation",
    description:
      "The steps an agent took, one line each. A line can open to show what's behind it.",
    height: 1500,
  },
  "message-scroller": {
    title: "Message scroller",
    icon: "conversation",
    description:
      "The box a chat scrolls in. It follows new messages, and stays put when you scroll up to read.",
    height: 1900,
  },
  attachment: {
    title: "Attachment",
    icon: "conversation",
    description: "A file or a picture in a chat or a form, with how its upload is going.",
    height: 1500,
  },
  "chat-typing": {
    title: "Typing dots",
    icon: "typing",
    description: "Who is typing, or a labelled line while the answer forms.",
    height: 200,
  },
  "doc-page": {
    title: "Doc page",
    icon: "list",
    description:
      "One page anatomy for documentation: an icon, title and summary header, a reading column and an On this page rail that becomes a bar on a narrow pane.",
    height: 540,
  },
  "tag-chip": {
    title: "Tag chip",
    icon: "tag",
    description: "A small grey label for a tag, a category or a linked thing.",
    height: 700,
  },
  "work-parts": {
    title: "Work parts",
    icon: "kanban",
    description:
      "The pieces the kanban, task list and gantt share: a group head with its count, the grey well, a white card, a drop hole and a property row.",
    height: 320,
  },
  "tags-input": {
    title: "Tags input",
    icon: "form",
    description:
      "Labels picked from the values already used. Typing filters them, a near miss puts the fix first, and a new label takes the Create row.",
    height: 1200,
  },
  "section-card": {
    title: "Section card",
    icon: "form",
    description:
      "A settings page kit: a panel with a 44px header and a line under it, a section header with a count chip, and a field row whose action sits at the control's height.",
    height: 1900,
  },
  table: {
    title: "Table",
    icon: "list",
    description: "Rows and columns, with a heading, a total and a caption. You write each cell.",
    height: 2900,
  },
  "table-view": {
    title: "Table view",
    icon: "list",
    description:
      "A whole table from a list of columns and a list of rows. It sorts, picks and groups rows, and has a look for loading and for no rows.",
    height: 4000,
  },
  "code-block": {
    title: "Code block",
    icon: "square",
    description: "Code, terminal output or changes, with a name, line numbers and a copy button.",
    height: 2900,
  },
  "side-panel": {
    title: "Side panel",
    icon: "sidepanel",
    description:
      "A sheet for one record: badges, doors out to other tools, a copy-a-prompt handoff and a stats strip.",
    height: 220,
  },
  "rich-editor": {
    title: "Rich editor",
    icon: "editor",
    description:
      "A writing page or a framed field on Tiptap, with a slash menu and a read-only twin.",
    height: 420,
  },
  "in-view": {
    title: "In view",
    icon: "reveal",
    description: "A block that rises into place the first time it scrolls into view.",
    height: 380,
  },
  magnetic: {
    title: "Magnetic",
    icon: "click",
    description: "A button that leans toward the pointer.",
    height: 900,
  },
  marker: {
    title: "Marker",
    icon: "square",
    description: "A quiet line in a conversation: a note, a date, a link or work in progress.",
    height: 640,
  },
  "progressive-blur": {
    title: "Progressive blur",
    icon: "sparkles",
    description: "A blur that gets stronger toward one edge, for a list that scrolls under it.",
    height: 370,
  },
  motion: {
    title: "Motion",
    icon: "animate",
    description: "Every CSS animation the kit ships, one live example each, with its import.",
    height: 900,
  },
  confirmation: {
    title: "Confirmation",
    icon: "dialog",
    description: "An agent asks before a risky step, then shows what was decided.",
    height: 1200,
  },
  "loading-state": {
    title: "Pixel loader",
    icon: "thinking",
    description: "A pixel spinner with a label and a running clock.",
    height: 220,
  },
  reasoning: {
    title: "Reasoning",
    icon: "conversation",
    description: "A collapsible thought trail with how long it took.",
    height: 240,
  },
  "voice-waveform": {
    title: "Voice waveform",
    icon: "activity",
    description: "Bars that move while someone speaks. Click to pause.",
    height: 200,
  },
};
