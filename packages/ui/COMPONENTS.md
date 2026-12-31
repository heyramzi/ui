# Components

Every component in `@heyramzi/ui`, one line each. Import a component from its subpath, e.g.
`import { Button } from "@heyramzi/ui/shadcn/button"`.

The style layer lives in [`src/tokens`](./src/tokens) and the motion CSS in
[`src/animations`](./src/animations). Components that already exist in
[shadcn-svelte](https://shadcn-svelte.com) are linked there from the root README.

## shadcn primitives (`src/shadcn`)

- `accordion` — Accordion
- `alert` — alertVariants, AlertVariant
- `alert-dialog` — AlertDialog
- `attachment` — Attachment
- `avatar` — Avatar
- `badge` — Badge, badgeVariants, BadgeVariant
- `breadcrumb` — Breadcrumb
- `button` — Button
- `calendar` — Calendar
- `card` — Card
- `checkbox` — Checkbox
- `code-block` — CodeBlock. Highlight with `useHighlightedCode` from `@heyramzi/ui/shadcn/hooks/use-highlighted-code.svelte` (Shiki, ANSI too)
- `collapsible` — Collapsible
- `command` — Command, computeCommandScore (the scorer, for a custom `filter`)
- `context-menu` — ContextMenu
- `dialog` — Dialog
- `dropdown-menu` — CheckboxGroup, CheckboxItem, Content, Portal, DropdownMenu, DropdownMenuCheckboxGroup
- `empty` — Empty
- `field` — Field and its parts, plus SimpleField: label, hint or error and the control, with the message linked by `aria-describedby`
- `hover-card` — HoverCard
- `input` — Input
- `input-otp` — InputOtp
- `label` — Label
- `message` — Message
- `message-scroller` — MessageScroller, the chat transcript scroller: follows a streamed reply, anchors each turn, keeps place on prepend
- `popover` — Popover
- `progress` — Progress
- `radio-group` — RadioGroup
- `scroll-area` — ScrollArea
- `select` — Select
- `separator` — Separator
- `sheet` — Sheet (`side`: `left`, `right` or `bottom`)
- `sidebar` — Sidebar
- `skeleton` — Skeleton
- `slider` — Slider
- `sonner` — Toaster
- `spinner` — Spinner
- `switch` — Switch
- `table` — Table
- `tabs` — Tabs
- `textarea` — Textarea
- `toggle` — toggleVariants, ToggleSize, ToggleVariant, ToggleVariants
- `toggle-group` — ToggleGroup
- `tooltip` — Tooltip
- `trace` — Trace, an agent's steps: reasoning, tool calls and sources as status rows that can expand

## Components (`src/components`)

Generic pieces built on the primitives, imported from `@heyramzi/ui/components/<name>`.

- `chip` — TagChip, CountChip, and FilterChip: a filter that is on, `label` and `onclick` to clear it. `pressed` makes it a toggle that stays in the row; `clearLabel` names it for a screen reader
- `contact-sheet` — ContactSheet, a rendered carousel's slides 3 in a row (2 on a phone), each opening full size in a viewer you swipe or walk with the arrow keys: `title`, `slides` (`RenderedSlide`: `n`, `src`, `thumb`, optional `download`), `preset` (`"4:5"`), `bind:index`, `labels`. DownloadSlides, the button that saves the whole set as one zip: put it in the panel's `actions`. slideAspect(`"4:5"`) is the CSS ratio on its own. For a deck you present, use `@heyramzi/ui/slides`
- `copy` — CopyButton, copyText, copyRichText, htmlToPlainText, Copied
- `data-table` — SortableHead, Pagination, InfiniteScroll, RowContextMenu, TableSkeleton, and the sort, page and filter helpers
- `flag` — Flag, FLAG_CODES, flagCode, languageCode, LANGUAGE_FLAGS (a SegmentedFilter option's `image`): a country flag from an ISO 3166-1 alpha-2 `code` (plus XK for Kosovo) or a `language` like `fr`, 1em tall at 3:2, one lazy `<img>` of `/flags/<CODE>.svg` each. Add `flagAssets()` from `@heyramzi/ui/vite` to the app's Vite plugins to serve the 250 SVGs (country-flag-icons, MIT, licence beside them). Decorative unless `label` is set. An unknown code renders nothing; to keep a row's layout, wrap it in `<span class="inline-block aspect-[3/2] h-[1em]">`
- `@heyramzi/ui/icons` — ICON_SIZES, ICON_WEIGHTS, ICON_MEANINGS: the five icon sizes, the three weights and one Phosphor glyph per meaning
- `hold-to-confirm` — HoldToConfirm, press and hold to confirm
- `list-page` — ListPageShell, MasterDetail, QueueRail, GroupedList, RailRow and the rest of the master-detail page kit, DetailPanel, ToolbarSearch, toolbarTriggerClass, NoticeBar, EmptyState, FilterPopover, FilterItem, FilterFacets, setSectionHost. FilterFacets is the FilterPopover in two steps: a list of `facets` (`id`, `label`, `options`, `selected`, `onToggle`, `variant`), then one facet's options and a row back. It counts and sums up what is on; `mark` draws a flag or a status ahead of an option, `onClear` adds the clear row
- `list-page` / `queue-rail.svelte` — QueueRail, everything inside a `MasterDetail` rail in one fixed order: `label` and `action`, the `head` snippet, the search (bind `search`, named by `searchPlaceholder`), the stage filter (bind `stage`; `stages`, `stageAriaLabel`, `counts`, `max`, `moreLabel`), the `filters` snippet for anything else, then the `RailRow`s as `children`. `empty` takes `EmptyState`'s props and replaces the rows. The page still passes `queueRailClass` and `queueRailWidth` to `MasterDetail`
- `list-row` — ListRow, one full-width row you press: `label`, `description`, `leading`, `end`, `caret`. A link with `href`, a button with `onclick`, plain text with neither. `active` for the open one, `pressed` for a toggle, `expanded` for a fold, `density="roomy"` for 44px, `children` for its own content. In a master and detail rail use RailRow
- `open-in` — OpenIn, a link out to a tool that takes the tool's name, label and mark as a prop
- `picker` — Picker, MarkPicker, pickerTriggerClass, a command palette at popover scale
- `pointer-menu` — PointerMenu, a ContextMenu your code opens with no trigger: `at` (`{ x, y }` in window pixels, `null` closes it), `beside` (a box to open next to), `label`, `onClose`. Its rows are ContextMenu's own: Item, CheckboxItem, RadioGroup, RadioItem, Label, Separator, Shortcut, Sub. `PointerMenu.Section` (`label`, `icon`, `open`) unfolds its rows in place
- `docs` — DocPage, OnThisPage, ScrollSpy: one page anatomy for documentation, an icon, title and summary header, a reading column and a contents rail that becomes a bar on a narrow pane
- `section-card` — SectionCard, a Panel (DetailPanel) with an h3 title: the 44px header, optional actions and a line under it
- `section-header` — SectionHeader, a section label with a count chip, a line of description and actions; SectionLabel, the label alone
- `table-view` — TableView, a read-only table from columns and rows: numeric columns, footer row, custom cell; opt-in: `bare`, sortable heads (`column.sortable`, bind `sort`; the caller orders `rows`), `rowHref` (a real link over the row; `onRowLink` opens in place on a plain click), `onRowClick`, `selectable` + bind `selected`, `rowMenu` (context-menu items), `group` (a `null` key sits with no header) + `groupHeader` + `collapsible`, `subRow` + `expanded`, `loading` (skeleton rows in the frame), `empty`, `trailing`, `head`, and per-column `hideBelow`, `sticky`, `interactive`, `class`
- `segmented` — AnimatedTabs (pill or underline), SegmentedFilter, SegmentedNav, SectionRuns, one bordered track with a sliding pill, a badge note and an overflow menu
- `theme` — ThemeProvider, mode, userPrefersMode, setMode, toggleMode, resetMode: the one light and dark system (mode-watcher, optional peer). Mount `<ThemeProvider initial onModeChange themeColors modeStorageKey />` once; flip with `toggleMode()`, read `mode.current`. Pair with `revealTheme(event, toggleMode)` from `@heyramzi/ui/lib/theme-transition.js` for the wipe
- `star-rating-input` — StarRatingInput
- `file-drop-zone` — FileDropZone, a drop zone over a real `<input type="file">`: drag, click, keyboard or paste; accept, size and count limits with French messages; a file list with thumbnails and remove. Plus checkFiles, matchesAccept, formatSize, describeLimits
- `svg` — Svg, an SVG file imported with `?raw`

## Effects (`src/effects`)

Named exports from `@heyramzi/ui/effects/<name>`, e.g.
`import { Marquee } from "@heyramzi/ui/effects/marquee"`.

- `interactive-hover-button` — InteractiveHoverButton, a dot that grows into the fill
- `animated-beam` — AnimatedBeam, AnimatedBeamProps, AnchorPosition
- `border-beam` — BorderBeam, BorderBeamProps and its size, colour and theme types
- `image-comparison` — ImageComparison, ComparisonImage, a before/after wipe with a bindable position, side badges and a hint sweep
- `magic-card` — MagicCard. Props: `class`, `contentClass`; the glow colour is `--magic-card-glow` set on `class`.
- `marquee` — Marquee
- `reveal` — InView, onInView, RevealPreset
- `spotlight` — Spotlight
- `theme-toggle` — ThemeToggle. Props: `isDark`, `mode` (`light`, `dark`, `system`; swaps in the Monitor icon), `onToggle`, `variant` (`outline`, `ghost`, `inverted`, `slide`; `inverted` boolean is an alias; `slide` is a pill with a moving thumb, coloured by `--theme-toggle-thumb-light`, `--theme-toggle-thumb-dark`, `--theme-toggle-track`, `--theme-toggle-glow` and friends set on `class`), `size`, `label`, `title`, `skipTransition`, `class`. `revealTheme(event, apply, { skip, duration, easing })` is the circular wipe on its own: `import { revealTheme } from "@heyramzi/ui/lib/theme-transition.js"` (every `./lib` subpath ends in `.js`, though the source is `.ts`).

## Animations (`src/animations`)

- `digit-pop-in` — keyframe utilities
- `dropdown` — keyframe utilities
- `input-shake` — keyframe utilities
- `learn-more-hover` — keyframe utilities
- `list-row` — rowIn, rowOut: Svelte `in:` and `out:` for a `.t-row` that joins or leaves a live list. Leave them off a list that filters, pages or is virtualized
- `modal` — keyframe utilities
- `page-side-by-side` — keyframe utilities
- `shimmer-text` — keyframe utilities
- `success-check` — keyframe utilities
- `text-swap` — keyframe utilities
- `thinking-states` — keyframe utilities

## AI and chat (`src/ai`)

Imported from `@heyramzi/ui/ai/<name>`, e.g. `import { AiButton } from "@heyramzi/ui/ai/ai-button"`.

- `ai-button` — AiButton
- `chat-window` — ChatGptWindow: a still or playing picture of a ChatGPT conversation for a marketing page, with a connector call row. `messages` takes user text, assistant text or a snippet, and tool steps; every printed string is a prop
- `confirmation` — Confirmation, ConfirmationTitle, ConfirmationState (`when` names the kind it shows), ConfirmationActions, ConfirmationAction, type ConfirmationKind
- `generation-progress` — GenerationProgress
- `prompt-input` — PromptInput, PromptInputBody, PromptInputToolbar, PromptInputTextarea, PromptInputSubmit
- `response` — Response
- `suggestion` — Suggestion, Suggestions
- `typing-dots` — TypingDots. A `label` makes it a `role="status"` line
- `voice-waveform` — VoiceWaveform

## Canvas (`src/canvas`)

Each component is imported by its file, e.g.
`import CanvasButton from "@heyramzi/ui/canvas/ui/CanvasButton.svelte"`. The rest is in the
[canvas README](./src/canvas/README.md).

- `ui/CanvasButton.svelte` — CanvasButton, the button of a canvas bar (`.cv-bar`): the icon as `children`, `label` for its name and tooltip, `tip` for other words or `false` for no tooltip, `shortcut` (`"V"` or `["mod", "Z"]`), `side`, `pressed`, `expanded`, `disabled`, `busy`, and `readout` for a value such as the zoom. Spread a menu trigger's or a toolbar item's `props` on it

## Record (`src/record`)

- `info-list` — InfoList. An editable label and value `<dl>`; `layout="row"` makes it a read-only band of items that wrap and truncate, with `term`, `content` and `action` snippets per row and a `trailing` snippet after the list
- `record-rail` — RecordRail, RecordRailTab. A record's side rail split into tabs (fields in one, a comment thread in the next), each with an optional count. A single tab draws no strip

---

Skipped on purpose: brand assets (logos, marks, brand renderer), kanban, list, gantt and status (they live in `@heyramzi/ui/work`), and charts
(they live in `@heyramzi/ui/charts`). The bot avatars
are in `src/agents`, imported from `@heyramzi/ui/agents`.
