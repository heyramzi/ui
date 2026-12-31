# Changelog

## [5.2.0](https://github.com/heyramzi/ui/compare/ui-v5.1.1...ui-v5.2.0) (2026-12-31)

### Features

* feat(ui): QueueRail draws a list rail in one fixed order, search under its label (TSK-5421)


## Unreleased

### New

* `QueueRail`, the inside of a `MasterDetail` rail in one fixed order: label and action, search, stage filter, any other filter, then the rows or an empty message. Import it from `components/list-page`. A page with a list rail keeps that list's search in the rail, and its toolbar holds none.

## [5.1.1](https://github.com/heyramzi/ui/compare/ui-v5.1.0...ui-v5.1.1) (2026-12-30)

### Bug Fixes

* fix(canvas): a card shows a mark only while it can be used (TSK-5395)


## [5.1.0](https://github.com/heyramzi/ui/compare/ui-v5.0.0...ui-v5.1.0) (2026-12-30)

### New

* `ContactSheet`, a rendered carousel's slides in a grid with a full-size viewer you can swipe, from `components/contact-sheet`. `DownloadSlides` saves the set as one zip, and `slideAspect` turns "4:5" into a CSS ratio.

### Features

* feat(ui): ContactSheet shows a rendered carousel's slides, with a viewer you can swipe (TSK-5396)

### Bug Fixes

* fix(canvas): bars and card chrome hold their size, centre and side at every zoom (TSK-5395)


## [5.0.0](https://github.com/heyramzi/ui/compare/ui-v4.2.1...ui-v5.0.0) (2026-12-29)

### Breaking changes

No app used any of these, so they're gone:

* The `avatar-group-hover`, `card-tilt`, `input-clear-dissolve`, `like-button`, `number-subtle-change`, `plus-menu-morph`, `resize` and `spinning-counter` animations, and `changeNumber`. For a number that moves, use `digit-pop-in`.
* `ChartTooltip`. The charts draw their own tooltip.
* `Toolbar` from `components/toolbar`. Use `ListPageShell`, which draws the same row.

### Looks

* A toast's action button is an outline, so the message reads first.
* The success check is flat and uses `--color-success`.
* A chart's headline and a sparkline's value use the text font with tabular numbers.
* A slide deck shows its first slide and its count in the served page, before any script.
* A deck's control bar is solid, so a full slide's words don't run through the counter.

### New

* `ListRow`, the plain row you press, from `components/list-row`.
* `FilterFacets`, a filter menu that opens one filter at a time, from `components/list-page`.
* `FilterChip`, a filter you press to clear, from `components/chip`.
* `PointerMenu`, a menu that opens at a point, from `components/pointer-menu`.
* `CanvasButton`, the canvas bar's button with its tooltip, from `canvas/ui/CanvasButton.svelte`.
* `LineChart` and `AreaChart` take `showFigure`, `showLegend`, `xTicks`, `yMax`, `formatTick`, `xReference`, `details`, `showTotal` and `showMissing`. A series can be `dashed`, or go without its fill with `area: false`.
* `LineChart` takes `yTicks`, `joinGaps` and `legendIcon`.
* `BarChart` takes `stacked={false}` for bars side by side, and `showLegend`.
* `DonutChart` binds `hoveredIndex`.

### Features

* feat(ui): PointerMenu opens a menu at a point, CanvasButton is the canvas bar's button (TSK-5322)
* feat(ui): ListRow, FilterFacets and FilterChip, the rows and filters an app wrote by hand (TSK-5322)
* feat(ui): BarChart sets series side by side, DonutChart binds its hovered slice, LineChart joins gaps (TSK-5322)
* feat(ui): LineChart and AreaChart take a legend, an x marker, a total row and dashed series (TSK-5322)
* feat(ui): the parts no app uses are gone, the toast button and success check are quieter (TSK-5313)

### Bug Fixes

* fix(site): the zoom and pointer menu demos are named by the words they show (TSK-5341)
* fix(slides): a deck shows its first slide and its count before the script runs (TSK-5341)
* fix(ui): the keyboard scrolls a Gantt and a crowded slide, and small targets are gone (TSK-5303)


## [4.2.1](https://github.com/heyramzi/ui/compare/ui-v4.2.0...ui-v4.2.1) (2026-12-29)

### Bug Fixes

* fix(work): WorkloadView's tray loads folded on a narrow page, and a list toolbar marks itself for the shell (TSK-5298)


## [4.2.0](https://github.com/heyramzi/ui/compare/ui-v4.1.0...ui-v4.2.0) (2026-12-29)

### Before you upgrade

- `ThreadLabels` has a new required key, `failed`: the line shown when a comment doesn't send. An app that types its own labels fails its typecheck until it adds one.
- `onPost` and `onEdit` can return `false` to keep what the person typed.
- `InboxLabels.selectThread` is no longer drawn. Kanban's `movedLabel` also gets `{ position, total }`, and `CanvasToolbar` labels take `selected` and `removed`.
- `TaskGantt` rows are 32px, 44px on touch, with a new `emptyLabel`.
- `TableView` with `fixed` cuts plain text to one line, so give that column a `title`.
- Status and chart colours are names for one utility palette of 8 hues. Every token name stays. Info blue is darker, and the dark delete red no longer follows `--brand-signal`.

### Features

* feat(ui): one utility palette of 8 hues, and the status and chart colours are names for them (TSK-5159)

### Bug Fixes

* fix(work): a day off takes no share of the week's hours, and "45 min" reads as a duration (TSK-5279)
* fix(ui): a sidebar sub-row keeps its fill when it is current and hovered (TSK-5291)
* fix(ui): the inbox reads its filter after it is set (TSK-5159)
* fix(work): WorkloadView sorts on older browsers and hides its empty avatar icon (TSK-5159)
* fix(ui): the canvas says what is selected, and its bars fit a phone (TSK-5159)
* fix(charts): the first date clears the value axis's zero (TSK-5159)
* fix(ui): the slide deck's overview scrolls, and a reveal is read out (TSK-5159)
* fix(ui): the ChatGPT window keeps its shapes and icons in high contrast mode (TSK-5159)
* fix(ui): a dashboard card fits long figures and words, and shows in high contrast mode (TSK-5159)
* fix(ui): a list page opens each record at its top, keeps focus and says when nothing matches (TSK-5159)
* fix(ui): a doc page marks the section you picked, and each of the last ones as you scroll (TSK-5159)
* fix(ui): Tab leaves a words-only inline editor, and its page wraps a long word (TSK-5159)
* fix(ui): the editor links from the caret, shows a pressed tool in high contrast, fits a phone (TSK-5159)
* fix(ui): a side panel's buttons run to its edge and wrap when they're many (TSK-5159)
* fix(ui): the inbox keeps the thread you're reading open, and focus never drops out of it (TSK-5159)
* fix(ui): the Gantt takes the height of a list row and answers a click (TSK-5159)
* fix(ui): the board and the task list say where a card landed (TSK-5159)
* fix(ui): Work parts share one fold arrow, and long titles stay in their card (TSK-5159)
* fix(ui): a thread keeps what you wrote when a send fails, and reads new messages out (TSK-5159)
* fix(ui): a sidebar row's action takes a 24px click, up from 20px (TSK-5159)
* fix(ui): a sparkline says No data, centres a flat line and fades the bars around the picked one (TSK-5159)
* fix(ui): a stacked bar names its colours, grows as one and marks the picked bar (TSK-5159)
* fix(ui): an area chart shows a lone point and never writes 0 for a gap (TSK-5159)
* fix(ui): a line chart shows a lone point, says No data for a gap, and holds in high contrast (TSK-5159)
* fix(ui): GenerationProgress uses the kit's Progress, so its bar is always in view (TSK-5159)
* fix(ui): VoiceWaveform shows its bars in high contrast mode (TSK-5159)
* fix(ui): typing dots with only an aria-label are read out (TSK-5159)
* fix(ui): a long figure on a number card shrinks to fit and never splits (TSK-5159)
* fix(ui): a number card wraps its words and shows a 0.6% move as 0.6% (TSK-5159)
* fix(ui): a gauge is named by its label and its real percent (TSK-5159)
* fix(ui): a ring's figure fits its middle and swaps at once on hover (TSK-5159)
* fix(ui): a donut slice holds still under the pointer and keeps its legend's colour (TSK-5159)
* fix(ui): Sidebar closes on one Escape, says the current page and shows it in high contrast (TSK-5159)
* fix(ui): Table view cuts a long name, and its hints work by mouse and keyboard (TSK-5159)
* fix(ui): Simple field shows its button, level with any field on touch (TSK-5159)
* fix(ui): Trace shows its running prop, and a cut title no longer widens a phone page (TSK-5159)
* fix(ui): the picked segment can be read in high contrast in a dark app (TSK-5159)
* fix(ui): a logo's stand-in letter keeps its tile in high contrast (TSK-5159)
* fix(ui): toasts float on the kit's shadow, and the border beam fades on the token (TSK-5159)


## [4.1.0](https://github.com/heyramzi/ui/compare/ui-v4.0.2...ui-v4.1.0) (2026-12-29)

### Features

* feat(work): the hours button reads cleanly and its hint follows the locale (TSK-5279)
* feat(work): a library row is a plain link, and its usage snippet matches the import (TSK-5279)
* feat(work): the load bar sits as far from two lines of text as from one (TSK-5279)
* feat(work): WorkloadView, a week per person beside the tasks that still need a day (TSK-5279)
* feat(work): TaskLibrary lists the jobs a team repeats and opens each one's SOP (TSK-5279)


## [4.0.2](https://github.com/heyramzi/ui/compare/ui-v4.0.1...ui-v4.0.2) (2026-12-29)

### Bug Fixes

* fix(ui): an app with its own palette gets the kit's shadows, status and chart colours (TSK-5128)


## [4.0.1](https://github.com/heyramzi/ui/compare/ui-v4.0.0...ui-v4.0.1) (2026-12-29)

### Bug Fixes

* fix(ui): the last column of a clickable table lines up with its panel header (TSK-5128)


## [4.0.0](https://github.com/heyramzi/ui/compare/ui-v3.21.1...ui-v4.0.0) (2026-12-28)

### Breaking changes

One part does each job now, and the parts no app used are gone. Rename these when you update:

| Before | Now |
| --- | --- |
| `Mark` | `Avatar` with `name`, `src` and `shape="square"` |
| `LanguageFlag` | `Flag` with `language="fr"`, and `showCode` for the letters |
| `DataTable` from `charts/dashboard` | `TableView`. Columns take `value`, `cell`, `bar`, `title`, `hint` and `sort`, and the table takes `fixed`, `emptyLabel` and `pageSize` |
| `StatCard` | `StatTile`, or `Sparkline` with `bleed` |
| `FieldRow` | `Field.Simple` with `action` |
| `NativeSelect` | `Select` |
| `DetailRow` | A plain `div` |
| `TimeSeriesChart` | `LineChart` with `softMax` and `yMin` |
| `AnimatedGroup` | `InView` with `stagger` |
| `Reasoning` | `Trace` with `running` |
| `PixelLoader` | `Spinner` |

`GroupedList` draws each group in a grey well. Add `flat` where the list sits inside a side list.

Removed, with nothing in their place:

- Charts: `FunnelChart`, `HeatmapChart`, `RadarChart`, `RadialBarChart`, `SankeyChart`, `ScatterChart`, `TreemapChart` and `WaterfallChart`, with their types and the `ChartLabels` keys only they read.
- Effects: `effects/image-reveal`, `effects/magnetic`, `effects/progressive-blur`, `effects/shader-gradient` and `TextEffect`.
- shadcn: `button-group`, `drawer`, `item`, `marker` and `pagination`. `vaul-svelte` is no longer a peer.
- Modules: `triage`, `work/docs`, 8 of the 11 `record` parts, `TaskDetail`, `TaskChip`, `TimeChip` and `TimeRing`.
- `AgentCast`, `ClaudeWindow` and `lib/sound.js`.

### Features

* feat(list-page): the side list and grouped lists take the kanban's grey well (TSK-5256)

### Bug Fixes

* fix(ui): the outlier scale sorts without toSorted, which old iPhones lack (TSK-5128)


## [3.21.1](https://github.com/heyramzi/ui/compare/ui-v3.21.0...ui-v3.21.1) (2026-12-28)

### Bug Fixes

* fix(ui): components work again on iPhones before iOS 16 and Chrome before 110 (TSK-5159)


## [3.21.0](https://github.com/heyramzi/ui/compare/ui-v3.20.0...ui-v3.21.0) (2026-12-28)

### What looks different

* `Select` and `NativeSelect` share the fields' states. A finger gets 44px, the same as an `Input` beside them, and 40px at `size="sm"`. A height you set on `Select.Trigger` now works, where the old one ignored it.
* `NativeSelect` text is 16px on a phone, so iOS doesn't zoom in.
* A label above a disabled field fades by itself.
* `ScrollArea` shows its bar whenever there's more to see, and the bar is dark enough to find. Pass `type="hover"` for the old way. In dark, the browser's own scrollbar is easier to see too.

* `Accordion` puts its caret on the middle of the first line and keeps a long question clear of it. Hover darkens the caret and no longer underlines the question. The focus ring stands off the text, and a plain link in an answer gets its underline back.
* `Collapsible` folds open and shut like the accordion. `forceMount`, `child` or your own `t-fold` leaves the motion to you.
* An upright `Separator` fills its row with no height set, and a plain `h-4` works.
* `ToolbarSearch`, the record fields and the time tracker use the small `Input`, so a finger gets a taller field.

* A half-ticked `Checkbox` is filled. An error on a `Checkbox` or a radio is a red edge with no halo. A radio's edge answers hover, its label fades when it's disabled, and its rows sit 44px apart on touch.
* A focused `Checkbox`, radio, `Switch`, `Slider` or `Button` has an outline in high contrast mode. Stack checkboxes 44px apart on touch, so their tap areas don't overlap.
* A click on an `InputOTP` box picks that digit, and your text size holds on a phone.
* `Switch` answers hover, and an error on it is a red edge with no halo.
* A `Slider`'s empty line shows in dark, and a finger can grab it along its whole length.
* The picked row of a menu or a `Select` is easier to see in dark. `Select`'s text is 16px on a phone, like an `Input`, and `Select.Separator` reaches both edges.
* `Dialog.Body` scrolls by itself, so a long form keeps its title and buttons in view. A long `AlertDialog` scrolls too.
* A `DropdownMenu` with no width class fits its longest row, where it used to be as wide as its button. Menus open with the same motion as a popover.
* `HoverCard.Content` lost its 12px top margin, so remove any `mt-0`. A side card opens below in a narrow window.
* `Calendar` slides to the next month, and its days are 44px on touch. `initialFocus` works inside a popover.
* `Command` and submenu rows are 44px on touch.
* `Command`'s list height moves as you type, and `Command.Empty` is small and grey. `Command.Loading` has the same look, and a screen reader hears both as a row it can't pick.
* `Tabs` are 44px on touch, and a row too wide for its place scrolls sideways.
* The marker of `Tabs`, `Segmented` and `Pagination` slides on a click and jumps on a key press.
* `Drawer` takes focus when it opens, and its backdrop, edge and title match a `Sheet`.
* `Sheet.Body` scrolls right up to the title and the footer. The close button of a `Sheet` and a `Dialog` sits on the title's line.
* High contrast mode shows the open tab, the picked `Command` row and the edge of every dialog, sheet and drawer.
* Fields use 16px text on any touch screen, an iPad included. The words beside a checkbox, radio or switch are taller to tap.
* `ScrollArea`'s bar fades in and out, answers hover, and shows in high contrast mode. A disabled `SecretInput` can't be revealed.
* High contrast mode shows whether a `Switch` is on, and the focus of a plain button or link.
* High contrast mode shows separators, avatar badges, accordion focus, the edge of every menu, popover and tooltip, and the picked row of a menu or a `Select`.
* `Accordion` questions are 2px shorter, and the page no longer dips when one answer replaces another. `Avatar` initials fade off the photo.
* A `Button` with `aria-disabled` fades like a disabled one, links included. Add `opacity-100` to keep yours solid. An error on a `Button` is a red edge with no halo.
* An open outline or dashed `Button` keeps its hover look, in dark too. An on `Toggle` answers hover.
* `CopyButton` shows a red cross when a copy fails and reads out `failedLabel`, so translate it. Its small kinds are easier to tap.
* High contrast mode shows an on `Toggle`, all four sides of a `Button` and the sliding `ThemeToggle`.
* A stacked `Field` has 8px between its parts, down from 12px, like `SimpleField`. Its label fades with a disabled control wherever that control sits.
* `SimpleField` without `for` names its controls as a group, and its hint or error reaches a radio group.
* A click beside the buttons of an `InputGroup` puts the cursor in its textarea.
* `TagsInput` shows `labels.failed` when `onValueChange` throws, so translate it. It catches the error, so report it yourself before you throw.
* `HoldToConfirm` is a `Button`, and its words turn white as the red reaches them, so remove `text-paper` from your `holding` content. A right click no longer confirms.
* The cross of a `TagChip` has 44px on touch, and its focus shows in high contrast mode.
* `Breadcrumb` links have the kit's focus ring and 44px on touch. `Breadcrumb.Ellipsis` is 20px, down from 36px.
* `Pagination` fits a phone, and high contrast mode shows the current page.
* A `Table` draws its own row lines, so drop `border-b last:border-0` from your rows. Rows are 44px tall under a finger, and a wide table's scrolling box is named by the table's `aria-label` or caption.
* `TableView` folds a row's details open, shows its empty state when rows are grouped, and tints a pinned cell with its row.
* `CodeBlock` wraps a long path and keeps its text clear of the copy button.
* `Segmented` looks like `Tabs`: 13px words, a bare number for a count, and the picked one stays in view when the row scrolls.
* `Picker` opens on the current value, and Enter on a button in its footer presses that button. `MarkPicker`'s spoken name has its value.
* `StarRatingInput` has empty stars you can see and no glow. Only the stars a press adds pop.
* `FileDropZone` keeps the browser from opening a file dropped on a disabled zone, and reads out what was added.
* `PromptInput` has the same edge, focus and error look as every field, with 16px text on touch. Its `class` lands on the box inside the form. A failed send keeps the send icon, and Stop returns the keyboard to the box.
* `Suggestions` wrap, and a `Suggestion` has a button's corners in place of the pill.
* `AiButton` shows a check when `status="done"` and reads its `label` out.
* `Confirmation` keeps its actions after a failure, and spins the one that was pressed. `ConfirmationTitle` is 14px and dark, so use `SectionLabel` for a small heading.
* `Toolbar` keeps its action in view: when space runs out, the menus scroll sideways. A folded search shows that it's on, and closing it returns focus. Its menus use 13px text.
* A table in a `SectionCard` lines up with the title. `SectionHeader`'s description is 12px, down from 14px.
* `RichEditor` has a toolbar on selected text, a plus and a menu beside each block, and a grouped slash menu. Translate their words with `labels`. The framed editor has 56px on its left for them, and lost its bottom bar.
* `RichEditor` shows `placeholder` on the empty line under the caret, "Type / for commands" by default, so write yours for any line. An empty heading says its level. `DocEditorPage` takes `labels.linePlaceholder`.
* `RichEditor` and `RichRenderer` share one type scale, checklists included. Tables have column lines and a plain first column. Set `--content-size` on a parent to size it all.
* `DocEditorPage` has a larger title and a wider left margin.
* `tiptapToMarkdown` and `markdownToTiptap` keep underline (as `<u>`), images, tables, checklists and lists of any depth. Give the result to the `full` preset: `notes` has no images, tables or checklists.
* `@tiptap/extension-drag-handle` and its collaboration packages are gone.
* `PromptInputTextarea` keeps a text size you pass, such as `text-base`, at every width.
* `InputOTP` takes the focus back when `disabled` goes off after a check, so a wrong code can be typed again at once.
* `text-destructive-ink` and `text-success-ink` come with `./design` too. An app with its own colours had grey errors in `Button`, `Alert`, `Badge`, `Field` and menus.
* `Sidebar` is a drawer up to 1023px, where its trigger opened nothing from 768px. Tab skips a folded one, and a long row name stops before its badge. `useSidebar().isMobile` follows the same width.
* A `LineChart` with `dashFromIndex` keeps its fill under the line, all the way through the dashes.
* `InlineEditor` draws no ring of its own when you pass `focus-bare` in `class`. Put `focus-box` on the box around it.
* A scrolling `Table`'s focus ring follows the card's corners.
* The canvas styles no longer dress Svelte Flow's label. Hide it with `proOptions={{ hideAttribution: true }}`.
* `StatusDot`, `StatusBadge` and `StatusIcon` stay still when they appear and move only when the status changes, so remove `animate={false}` where that's all it was for. High contrast mode shows them.
* Code reads inside a filled `Message` bubble. A bubble you can press has 44px on touch.
* The button on a picture `Attachment` is solid, and a failed one's message is easier to read.
* `MessageScroller.Button` is solid in dark, and the thread shows its focus. Put a "Show earlier" button above `MessageScroller.Content`, or the thread jumps.
* A waiting step in a `Trace` is easier to read. Rows you can press have 44px on touch, so remove your own `min-h-11`.
* An `Alert` shows its whole title, where it stopped after one line, and its links are underlined.
* An `Item` that is a link or a button answers hover, press and keyboard focus, and fades when disabled. Its corners are rounder.
* High contrast mode shows the edge of a `Card` and of anything with `shadow-card`.
* A focused toast has the kit's ring, in dark too. High contrast mode shows it, and the shape of a `Skeleton`.
* `Progress` shows in high contrast mode, where its fill used to vanish. The empty part of a `Progress` or a `Slider` is outlined there.
* `InputOTP` shakes on a wrong code. Remove your own shake if you set `aria-invalid`.
* `FieldError` fades in.
* `InView`, `AnimatedGroup` and `TextEffect` show with no script, and move for 500ms.
* `Marquee` holds still under a mouse by default, and a tap pauses it. Bind `paused` to a pause button for keyboards.
* `ImageReveal` is a real image that opens once from under grey tiles. It takes `src`, `alt` and `class`.
* `BorderBeam` follows the page's `.dark` class. Pass `theme="dark"` to keep the old look on a light page.
* `MagicCard` lights the piece of edge nearest the pointer. `AnimatedBeam` moves at a steady pace and stops off screen.
* `Magnetic` glides to the pointer and leaves the element's own transitions alone. A finger doesn't move it.
* `InteractiveHoverButton` is built on `Button`, so it takes `loading` and any `Button` attribute. Keyboard focus fills it too.
* `ImageComparison` stays put while a finger scrolls past, and its handle shows on any picture. It has no `role="group"` now, so find it by its slider.
* `ShaderGradient` is smooth, with no grain. `ProgressiveBlur`'s `intensity` is now the blur at the edge, in px.
* A `Marquee` can be scrolled with the keyboard under reduced motion.
* Gone, since no app used them: the reveals' `blur`, `scale` and `zoom` presets, `per="line"`, `once`, `margin`, `amount`, `duration`, `onMount` and `onLeave`, `stagger` on `TextEffect`, and `observeInView`.
* Gone from the light effects, since no app used them: `BorderBeam`'s `saturation`, `hueRange`, `pauseWhenOffscreen`, `onActivate`, `onDeactivate` and preset exports, `MagicCard`'s `glow` and `radius`, `AnimatedBeam`'s `curvature`, `reverse` and offsets, `ProgressiveBlur`'s `layers`, and `ShaderGradient`'s grain, `pixelDensity`, `bgColor`, `brightness` and most camera props.
* `Select` and `TagsInput` open their list with the same motion as a menu, and the `TagsInput` list lines up with its field.
* `NoticeBar` folds in and out by itself, so remove your own `t-enter`. It has a wrapper now.
* Rows in `TriageQueue`, `Thread` and the inbox fade, then fold. Clearing or snoozing a thread moves focus to the next one.
* A working `AiButton` or `ConfirmationAction` keeps its width and shows a spinner. `processingLabel` and `busyLabel` are only read out.
* `TriageTask` renders a `div`, because `TriageQueue` draws the `li`.
* Content fades in after a `SkeletonDelay` that showed its skeleton.
* A checkbox, radio or switch in a `Field` inside a `Field.Label` now has a name for a screen reader. Chrome gave it none before.
* A link in an `AlertDialog` description is underlined.
* `Toaster` adds your `class` to its own, where it used to replace it.
* `LineChart`'s fill stays on its line where the dashed tail starts.
* On a text x axis, the charts pick the point under the pointer, where they often picked its neighbour. The bright stretch of a hovered line is centred on that point.
* `AreaChart`, `LineChart` and `TimeSeriesChart` name the hovered x value in a pill on the x axis. Every series gets a dot in its own colour, where only the last one had a dot.
* `AreaChart` with `stacked` stacks its areas, where it only made room for the sum before. Each line sits on the one below, and the tooltip keeps each series' own value.
* `AreaChart` shows values below zero, where they ran off the plot. A `reference` below zero shows too.
* `LineChart` and `BarChart` show values below zero, where they ran off the plot. In a stacked bar, the negatives pile down from zero on their own.
* `AreaChart`, `LineChart` and `BarChart` draw a line at zero, and a tick under it, when a value goes there.
* `WaterfallChart` has a tick below zero when a bar goes there, so its plot reaches a little lower.
* `HeatmapChart`'s lighter shades are stronger, so the lightest no longer passes for zero.
* `hatch` and `lines` stay upright in `RingChart`, as in `DonutChart`.
* `FunnelChart` writes its shares in the reader's own locale, like its values: "8,5 %" in French.
* The arrow keys show the dot of a right-axis series in `AreaChart`, as hover does.
* A number that counts up keeps the decimals of its final value, where it used to flicker through $8,099.926.
* `NumberChart` draws no dash when you leave `delta` out. Pass `delta={null}` for the dash.
* A horizontal `Legend` keeps each value beside its label, where the value used to wrap onto a second row.
* The label of a `reference` line sits clear of the line.
* `TimeSeriesChart` and the bars of a `StatCard` show values below zero, with a zero line. A `yMin` you set still wins.
* Every label of an axis is written one way, and a shortened one keeps its currency: $0, $5k, $10k. A minus sign alone no longer shortens a label.
* A tap on a chart keeps its tooltip up until you tap elsewhere or scroll.
* `LineChart` and `BarChart` skip names along the bottom when they would run into each other. The tooltip and the hidden table keep them all.

### Removed, because no app used it

* `SecretInput` has no `variant="obfuscate"`, `maskedLabel` or `size`.
* `Accordion.Trigger` has no `indicator`.
* `ToolbarSearch` has no `size`. Both values gave the same box.
* `MessageScroller.Button` has no `variant`, `size`, `label` or `child`.
* `Command.Input` has no `wrapperClass`, and `Command.Dialog` has no `closeLabel`.
* `Sidebar.Trigger` and `Sidebar.Rail` have no `label`. `useSidebar()` has no `expanded` or `id`.
* `Tooltip.Content` has no `arrowClasses`. The `MenuItemVariant` type is gone.

### New to use

* `RadarChart` compares a few shapes over 3 to 10 axes. The names round it wrap, so they never touch.
* `RadialBarChart` puts one bar per category round a centre, on one scale, and takes `fill`. Keep `RingChart` for a few measures that each have a goal of their own.
* `ScatterChart` draws points on 2 number axes. `sizeKey` turns them into bubbles and `groupKey` colours them.
* `TreemapChart` sizes tiles by value, in a list or in groups. A name shows where it fits, and the tooltip has the value and its share. It takes `labels`.
* `SankeyChart` draws what flows from where to where. Hovering a node or a link lights its whole path. It takes `labels`.
* `lines` on `BarChart` draws lines over the bars, on their scale or on a second axis with its own `format`.
* `area={false}` on `LineChart` drops the gradient under the lines.
* `format` on a `Figure` series row writes that row in its own unit.
* `labels` on every chart translates the words it writes itself, screen reader text included. They all take the same `ChartLabels`. `AreaChart`, `LineChart` and `Sparkline` take `xLabel`, and `Sparkline` takes `yLabel`.
* `reference` on `LineChart` and `BarChart` draws a dashed line at a target, like on `AreaChart`.
* `DonutChart` and `RingChart` take the arrow keys and carry a hidden table of their values. A chart with one slice or one ring stays a plain image. Name a donut with `label`.
* An empty `TimeSeriesChart` says "No data", like the other charts.
* `fill="dither"`, `"hatch"`, `"dots"` or `"lines"` on `AreaChart`, `BarChart`, `FunnelChart`, `WaterfallChart`, `RingChart`, `RadialBarChart` and `DonutChart`.
* `backdrop="hatch"`, `"dots"` or `"grid"` on `AreaChart`, `LineChart`, `BarChart`, `TimeSeriesChart` and `ScatterChart` puts a faded pattern in place of the grid lines.
* `reveal="light"` on `AreaChart` and `LineChart` runs a glow in the series colours along the edge of the entrance.
* `reveal="particles"` on `RingChart`, `DonutChart` and `FunnelChart` gathers particles into the shape as it enters.
* `SuccessCheck` from `components/success-check` draws the disc and the tick, and plays when it mounts. It replaces the `.t-success-check` classes, so delete your own disc and SVG. `bare` shows only the tick.
* `success="Code accepted"` on `InputOTP` turns the boxes green and tells a screen reader.
* `fieldTriggerClass()` from `shadcn/field` gives a popover's button the same box as a `Select`.
* `Label` takes `variant="muted"`, small and grey.
* `Select.Value` shows the picked label, or a `placeholder`.
* An `aria-label` on `ScrollArea` names the box that scrolls, so a screen reader says it.

### Under the hood

* Every shadcn part we changed now wraps shadcn's raw code in place of an edited copy.
* An app that lists kit folders in `@source` and doesn't import `@heyramzi/ui/design` adds `@heyramzi/ui/src/ui`.
* CSS aimed at `.t-modal-backdrop` no longer reaches a `Sheet` or an `AlertDialog`. Aim at `[data-slot="sheet-overlay"]` or `[data-slot="alert-dialog-overlay"]`.
* `Command.Shortcut` renders a `span`, where it was a `kbd`.
* `bubbleVariants` and `codeBlockVariants` return shadcn's classes. Use the components for the kit's look.

### Features

* feat(gantt): the chart sits in the kanban's grey well, its rows on one white card (TSK-5256)
* feat(work): the task list's groups are grey wells with one white card of rows (TSK-5256)
* feat(charts): target lines on lines and bars, fills on funnel and waterfall, arrow keys on donut and ring (TSK-5219)
* feat(charts): tooltips stay after a tap, axis labels agree and fit, and every chart translates (TSK-5231)
* feat(charts): TreemapChart and SankeyChart (TSK-5229)
* feat(charts): lines over a BarChart's bars, on their axis or a second one (TSK-5229)
* feat(charts): RadarChart, RadialBarChart and ScatterChart (TSK-5228)
* feat(charts): a light and a particle entrance, both opt in (TSK-5224)
* feat(charts): labels on the funnel, waterfall and heatmap, a tick below zero, clearer shades, upright ring patterns (TSK-5228)
* feat(charts): AreaChart stacks its areas and reaches below zero (TSK-5228)
* feat(kit): an underline SegmentedFilter, and donut and counts skip a 0ms entrance (TSK-5225)
* feat(onboarding): the light, the card and its arrow travel from step to step (TSK-5227)
* feat(ui): chart fills, backdrops and an x axis pill, and a line fill that follows its dashed tail (TSK-5220)
* feat(editor): one Notion-like editor: selection toolbar, block menu, slash menu, quiet type (TSK-5159)
* feat(charts): HeatmapChart, a calendar of days or an x by y grid in one hue (TSK-5221)
* feat(ui): the slash menu groups its commands, prints what to type, and stays in view (TSK-5159)
* feat(onboarding): tours cross pages, survive a reload, wait for a real click and take a custom card (TSK-5222)
* feat(ui): the block under the pointer gets a plus and a handle with a menu (TSK-5159)
* feat(charts): WaterfallChart, rises and falls between totals, right across zero (TSK-5221)
* feat(charts): FunnelChart, stages joined by curves with their share of the first (TSK-5221)
* feat(workbench): 13 toolbar, status and chat parts approved, chart type fix, release notes (TSK-5159)
* feat(ui): selecting text in the rich editor opens a toolbar beside it (TSK-5159)
* feat(site): the workbench groups our parts by library, and Item's line leaves its list valid (TSK-5159)
* feat(ui): eleven more atoms validated, with their release notes (TSK-5159)
* feat(ui): Success check is one component whose disc comes into focus with its tick (TSK-5159)
* feat(site): each part and motion links its original (TSK-5159)
* feat(ui): approve Input OTP, Checkbox, Radio group, Switch, Slider and Select (TSK-5159)
* feat(ui): Checkbox and Radio group share one set of states, on pages that show them all (TSK-5159)
* feat(ui): Separator, Accordion and Collapsible wrap shadcn's raw parts (TSK-5159)
* feat(ui): Select, NativeSelect, Label and ScrollArea wrap shadcn's raw parts (TSK-5159)

### Bug Fixes

* fix(kanban): the drop slot holds still, with a magnet that needs a clear move (TSK-5128)
* fix(kanban): columns keep their 240 to 420px on a board 448 to 640px wide (TSK-5128)
* fix(charts): a bottom label only drops when it would touch the next one (TSK-5231)
* fix(charts): TimeSeriesChart passes the rows its type allows (TSK-5231)
* fix(charts): time series and stat bars go below zero, lines can drop their area, ticks keep their currency (TSK-5231)
* fix(charts): a narrow BarChart with negatives keeps its ticks apart (TSK-5228)
* fix(charts): the legend keeps values in line, no stray dash, a clear reference label (TSK-5231)
* fix(ui): the message box keeps the text size an app gives it on a desktop (TSK-5159)
* fix(ui): errors keep their red in apps with their own colours, and a wrong code gives the cursor back (TSK-5159)
* fix(charts): a counting figure keeps the decimals of its value, and reveal is playable (TSK-5224)
* fix(charts): LineChart and BarChart show values below zero (TSK-5228)
* fix(editor): menus are never clipped, tasks take 24px and say their own name, Tab reaches the image tools (TSK-5159)
* fix(editor): Markdown keeps underline, images, tables, checklists and deep lists (TSK-5159)
* fix(charts): a one-stage funnel fills its row, and a bar under zero clears the names (TSK-5221)
* fix(ui): the editor pages show a whole document, a box, an empty field and the reader (TSK-5159)
* fix(charts): the funnel opens in one piece, and the waterfall's comment drops its dash (TSK-5221)
* fix(ui): Tab skips a folded Sidebar (TSK-5159)
* fix(ui): an empty line in the editor says what to do, and an empty heading says its level (TSK-5159)
* fix(ui): the editor and the reader share one quiet document type, checklists included (TSK-5159)
* fix(ui): the Sidebar opens as a drawer on a tablet, and its badge keeps to its row (TSK-5159)
* fix(table): a scrolling table's focus ring follows the card's corners (TSK-5159)
* fix(charts,editor,canvas): the fill follows a dashed line, the ring follows the box, no Svelte Flow label (TSK-5159)
* fix(ui): Confirmation offers another try after a failure, and spins the answer you picked (TSK-5159)
* fix(ui): AI button shows and says when it's done (TSK-5159)
* fix(ui): Suggestions wrap, and each one is a button's shape (TSK-5159)
* fix(ui): Prompt input is Input group's box, and Enter in Safari no longer sends half a word (TSK-5159)
* fix(ui): a waiting step in Trace is readable, and a row you press has 44px on touch (TSK-5159)
* fix(ui): Message scroller's button is solid in dark mode, and the thread shows its focus (TSK-5159)
* fix(ui): a table row's high contrast outline shows under a mouse only (TSK-5159)
* fix(ui): Status icon fades in a new status, and takes the list's own colour (TSK-5159)
* fix(ui): Status badge has an edge in high contrast, and fades from one status to the next (TSK-5159)
* fix(ui): Status dot moves only when its status changes, and its check shows in dark (TSK-5159)
* fix(ui): a table in a Section card lines up with its title, and a long title breaks (TSK-5159)
* fix(ui): Toolbar keeps its action in view, and its folded search says it's on (TSK-5159)
* fix(ui): Attachment's button shows on any picture, and its focus shows in high contrast (TSK-5159)
* fix(ui): Pagination fits a phone and marks the page in high contrast (TSK-5159)
* fix(ui): Breadcrumb links take a thumb and show the kit's focus ring (TSK-5159)
* fix(ui): Tag chips in a wrapping row never share a touch area (TSK-5159)
* fix(ui): code reads inside a filled message, and a bubble you press has 44px (TSK-5159)
* fix(ui): no line above the first group a search leaves, and a failed file's message is readable (TSK-5159)
* fix(ui): Code block wraps a long path and keeps its text clear of the copy button (TSK-5159)
* fix(ui): Table view folds its details open, and its page takes in Data table's (TSK-5159)
* fix(ui): Table draws its row lines and works on a phone and in high contrast (TSK-5159)
* fix(ui): an empty Tags input's spoken name has its visible words (TSK-5159)
* fix(ui): File drop zone keeps your place, and answers a file it can't take (TSK-5159)
* fix(ui): Tags input looks like a field while you edit, and says when a save is refused (TSK-5159)
* fix(ui): Star rating shows what a click would add, and an empty star can be seen (TSK-5159)
* fix(ui): Tag chip's remove button takes a thumb and shows its focus (TSK-5159)
* fix(ui): Picker opens on its current value, and a screen reader hears the rows (TSK-5159)
* fix(ui): a click beside an input group's button puts the cursor in its textarea (TSK-5159)
* fix(ui): Hold to confirm stays readable, keeps its width and confirms once (TSK-5159)
* fix(ui): Item answers as a link or a button (TSK-5159)
* fix(ui): Empty breaks a long name in its title (TSK-5159)
* fix(ui): Alert shows its whole title and underlines its links (TSK-5159)
* fix(ui): Card shows its edge in high contrast and breaks a long name (TSK-5159)
* fix(ui): SimpleField names a group of controls and always links its message (TSK-5159)
* fix(ui): a field's label fades with its control wherever it sits, and Field has a page (TSK-5159)
* fix(ui): Segmented matches Tabs, and its picked segment shows in high contrast (TSK-5159)
* fix(ui): a loading Command row is named by its own words, and Marker's page link has a target (TSK-5159)
* fix(ui): menus, popovers and Select read in high contrast mode (TSK-5159)
* fix(ui): the sliding Theme toggle shows in high contrast (TSK-5159)
* fix(ui): Copy button shows and says when a copy fails (TSK-5159)
* fix(ui): an on Toggle shows in high contrast and answers hover (TSK-5159)
* fix(ui): Button shows open, disabled links and high contrast (TSK-5159)
* fix(ui): Switch, Skeleton and toasts show in high contrast mode (TSK-5159)
* fix(ui): Avatar, Separator, Accordion and Collapsible hold in every state (TSK-5159)
* fix(ui): Image comparison stays put while the page scrolls, and shows on any picture (TSK-5159)
* fix(ui): fields and Scroll area hold in high contrast, on an iPad and when they fade (TSK-5159)
* fix(ui): Interactive hover button stands on Button, and focus fills it (TSK-5159)
* fix(ui): a still Marquee and the Progressive blur list scroll by keyboard (TSK-5159)
* fix(ui): Magnetic glides in, and leaves the button's own fades alone (TSK-5159)
* fix(ui): a keyboard can scroll a still Marquee, and a broken photo drops its tiles (TSK-5159)
* fix(ui): six light effects work in both themes and stop when unseen (TSK-5159)
* fix(ui): Progress and Slider keep a visible bar in high contrast mode (TSK-5159)
* fix(ui): reveals, Marquee and Image reveal are readable with no script (TSK-5159)
* fix(ui): an empty or loading Command list is valid for a screen reader (TSK-5159)
* fix(ui): Sheet, Drawer, Command and Tabs validated in every state (TSK-5159)
* fix(ui): tags list lines up with its field, accordion caret ends with its fold (TSK-5159)
* fix(ui): the 13-part motion audit is closed, bar Command (TSK-5159)
* fix(ui): a control in a choice card has a name for a screen reader (TSK-5159)
* fix(ui): a long Dialog keeps its title and its buttons in view (TSK-5159)
* fix(ui): a long Alert dialog scrolls instead of leaving the screen (TSK-5159)
* fix(ui): a finger gets 44px on a Context menu row that opens a submenu (TSK-5159)
* fix(ui): a date picker looks like a Select and opens on its day (TSK-5159)
* fix(ui): a menu is as wide as its longest row, and opens with motion (TSK-5159)
* fix(ui): hover cards and popovers stay on screen and are named right (TSK-5159)
* fix(ui): a tooltip stays 8px inside the window (TSK-5159)
* fix(ui): a field's error fades in (TSK-5159)
* fix(ui): a wrong code shakes the Input OTP and a right one turns it green (TSK-5159)
* fix(ui): Calendar slides its days, and fits a finger (TSK-5159)
* fix(ui): a combobox looks like a Select, and its list fits a finger (TSK-5159)
* fix(ui): Native select's prompt is quiet, like Select's (TSK-5159)
* fix(ui): a menu's picked row shows in dark, and Select's text is 16px on a phone (TSK-5159)
* fix(ui): Checkbox and Radio group show focus in high contrast (TSK-5159)
* fix(ui): a click on a code box picks that box (TSK-5159)
* fix(ui): the line between Select's groups reaches both edges of the list (TSK-5159)
* fix(ui): Switch and Slider answer hover, errors and a finger like the other controls (TSK-5159)
* fix(ui): a fold keeps its clip with a transition, so a quick second click reverses (TSK-5159)


## [3.20.0](https://github.com/heyramzi/ui/compare/ui-v3.19.0...ui-v3.20.0) (2026-12-26)

### What looks different

* Toast icons carry their colour: green success, red error, amber warning, blue info. Toasts use your font and the card's corners, and their text stays readable in dark.
* Initials in an `Avatar` follow its width, so `size-7` needs no text class. Your own text size still wins.
* The `Avatar` fallback is a step darker, because its grey vanished on the page. Avatars in a group overlap less, and their ring is the card's colour.
* A `Kbd` shows on the grey page, and inside a button it takes the label's colour.
* `Command.Shortcut` uses your font. It fell back to the browser's monospace.
* Fields share one set of states. Focus is one clean ring that follows the corner, an error is a red edge with no glow, and an error you're typing in keeps the ring in red. A read-only field turns grey, and the value stays black in an error.
* `InputOTP` draws separate boxes with a blinking cursor, and spellcheck no longer marks the code. Pass `aria-invalid` when the code is wrong.
* A number `Input` has no arrows.

### New to use

* `Avatar` takes `size="xs"`, 20px.
* `Input` and `SecretInput` take `size="sm"`, 28px.
* `Kbd` takes `size="sm"`, 16px tall with 11px text.
* `@heyramzi/ui/raw/<part>` is shadcn's own part, untouched. `@heyramzi/ui/shadcn/<part>` stays ours.

### Under the hood

* `Kbd`, `Badge`, `Button`, `Input`, `Textarea`, `InputGroup` and `InputOTP` now wrap shadcn's raw parts in place of an edited copy. The first three look and behave the same.
* An app that lists kit folders in `@source` adds `node_modules/@heyramzi/ui/src/ui`, or those parts lose our styles. An app that scans all of `@heyramzi/ui/src`, or imports the kit's design CSS, needs nothing.

### Features

* feat(ui): text fields wrap shadcn's raw parts and share one set of states (TSK-5159)
* feat(ui): Kbd, Badge and Button wrap shadcn's raw parts (TSK-5159)
* feat(ui): toasts in our tones, avatar initials that follow the size, a small Kbd (TSK-5150)


## [3.19.0](https://github.com/heyramzi/ui/compare/ui-v3.18.0...ui-v3.19.0) (2026-12-26)

### What looks different

* Filled, ghost and destructive buttons paint their full height. They drew 2px short beside an outline button.
* `Toggle`, `ToggleGroup` and `ButtonGroup` have Button's 10px corners. `Toggle` also takes its hover, its press and its bigger size on touch, and a pressed one is darker. Items inside a padded track of your own may need `rounded-md`.
* A large button has 12px of side padding, and less on the side with an icon.
* A `text` button wraps inside a flex row, and one line of it is as tall as the button beside it.
* `ThemeToggle` is built on Button. At `size="default"` the button is 36px, and it was 40px. The slide keeps its size, and its halo, turning sun and rocking moon no longer loop.
* Three Apple symbols were solid shapes and now draw properly: `arrow.up.circle.fill`, `square.stack.3d.up` and `square.and.pencil`.
* A `secondary` badge and the `Progress` track show on the grey page, where their grey used to vanish. The `Progress` fill has a round end.
* A `Spinner` at `size-3` is bold. Under reduced motion it fades in place, where it used to freeze.
* Skeletons are easier to see in dark.
* A badge that's a link keeps its own colour on hover.

### New to use

* `Badge` takes `size="sm"`: 16px tall with 11px text.
* `Progress` takes `size`: `sm` 4px, `default` 6px, `lg` 8px.

### Features

* feat(ui): badge, progress, spinner and skeleton pages, and approvals kept in the repo (TSK-5150)
* feat(ui): one button family, molecules filed as molecules, Apple symbols redrawn (TSK-5150)

### Bug Fixes

* fix(ui): a caller's own on color wins on an outline Toggle in dark (TSK-5150)


## [3.18.0](https://github.com/heyramzi/ui/compare/ui-v3.17.0...ui-v3.18.0) (2026-12-26)

### What looks different

* Icons draw at 12, 14, 16, 20 or 24px. The editor toolbar and the previous and next arrows grow to 16px, and the slash menu shrinks to 16px.
* Every 12px icon is bold. A caret that opens something is 14px and regular.
* An error shows `XCircle` in toasts, `NoticeBar` and `FileDropZone`. A warning in `NoticeBar` shows the triangle. It was the other way round there.
* Look-alike glyphs are gone: one envelope, one lock, one flag, one send arrow and one set of dots for more actions.
* An `Avatar.Badge` that holds an icon grows to 14px, or 16px on a large avatar.

### New to use

* `@heyramzi/ui/icons` exports `ICON_SIZES`, `ICON_WEIGHTS` and `ICON_MEANINGS`: the scale, and one Phosphor glyph per meaning with the look-alikes to avoid.
* `Spinner` takes `weight`.

### Features

* feat(ui): one icon scale, one weight rule and one glyph per meaning (TSK-5144)


## [3.17.0](https://github.com/heyramzi/ui/compare/ui-v3.16.0...ui-v3.17.0) (2026-12-25)

### What looks different

* A checked radio is a filled circle with a light dot, like the checkbox. It was an outlined ring with a dark dot.
* File rows in `FileDropZone` sit 8px apart. They were 6px apart.
* The pagination ellipsis is 32px wide, the size of a page link, so the row holds still. It was 36px.

### New to use

* `Button` takes `loading`. After 300 ms a spinner replaces the label at the same width and stays at least 500 ms. Pass `false` at rest.
* `Progress` with `value={null}` shows a moving sweep.
* `@heyramzi/ui/animations/number-subtle-change` exports `changeNumber`, which cross-fades only the digits that changed.
* `@heyramzi/ui/animations/list-row` exports `rowIn` and `rowOut`, for a live list that adds and removes rows.
* `TableView` rows glide to their new place on a sort, up to 50 rows. On your own table, attach `glideRows`.

### Features

* feat(ui): quiet numbers, chips, list rows and sorted rows move (TSK-5135)
* feat(ui): state motion for radio, loading button, unknown progress and pagination (TSK-5135)


## [3.16.0](https://github.com/heyramzi/ui/compare/ui-v3.15.0...ui-v3.16.0) (2026-12-25)

### Breaking changes

* The category palette goes from 11 colors to 7. These 4 are gone, as `--cat-X`, `--color-cat-X` and every utility built on them (`bg-cat-X`, `text-cat-X`), and so is `--color-cat-cyan-ink`. Each was a near copy of the color that replaces it:
  * `cyan` becomes `teal`
  * `indigo` becomes `blue`
  * `rose` becomes `pink`
  * `yellow` becomes `amber`
* `--chart-2` to `--chart-5` are now the same colors on a page as inside a chart: blue, orange, green, pink. Outside a chart they were green, highlight, signal and cyan. `--chart-6` (teal) is new there.

### Features

* feat(ui): 7 category colors, an ink for each, and one meaning for --chart-N (TSK-5132)
* feat(site): the workbench runs on the dev server only (TSK-5119)
* feat(site): a workbench to review every component (TSK-5119)

### Bug Fixes

* fix(site): the theming demo colours its buttons, switch and badge (TSK-5132)
* fix(ui): one focus ring per control, on the control's own corners (TSK-5128)
* fix(ui): one row for every menu, and tokens where values were typed (TSK-5119)


## [3.15.0](https://github.com/heyramzi/ui/compare/ui-v3.14.0...ui-v3.15.0) (2026-12-24)

### Breaking changes

* `@heyramzi/ui/shadcn/bubble` is gone. Import `Bubble`, `BubbleContent`, `BubbleGroup` and `BubbleReactions` from `@heyramzi/ui/shadcn/message`. The props are the same.
* `--color-input` is darker in light mode, so every field, checkbox and switch has an edge you can see. A line that isn't a field's edge should use `border-border`.

### Features

* feat(ui): Message holds the bubble parts, so import Bubble from shadcn/message (TSK-5090)

### Bug Fixes

* fix(ui): a table that scrolls sideways can be reached and scrolled from the keyboard (TSK-5090)
* fix(review): the expand button shows on touch, and hover styles stay off a tap (TSK-5090)
* fix(ui): TaskList ends at its last row, and showing all kanban columns grows each one in (TSK-5090)
* fix(ui): Command and list rows no longer scroll the page to their selected row (TSK-5090)
* fix(ui): field edges hold 3:1 in light, and InputGroup matches Input in height, radius and focus (TSK-5090)
* fix(ui): a closing dialog, sheet or menu lets clicks through, and every fold turns around mid-way (TSK-5090)


## [3.14.0](https://github.com/heyramzi/ui/compare/ui-v3.13.4...ui-v3.14.0) (2026-12-22)

### Features

* feat(ui): ClaudeWindow shows Opus 5.6 by default (TSK-4953)

### Bug Fixes

* fix(ui): focus rings show at once, and popups turn around mid-way (TSK-4974)


## [3.13.4](https://github.com/heyramzi/ui/compare/ui-v3.13.3...ui-v3.13.4) (2026-12-19)

### Bug Fixes

* fix(ui): editor toolbar and slash items load the extension command types (TSK-4856)
* fix(ui): dropdown submenu renders in a portal, so a scrolling menu no longer clips it (TSK-4856)
* fix(ui): test setup replaces jsdom 31.3's real matchMedia (TSK-4762)
* fix(deps): TypeScript 7 checks Svelte through the content mapper (TSK-4762)


## [3.13.3](https://github.com/heyramzi/ui/compare/ui-v3.13.2...ui-v3.13.3) (2026-11-27)

### Bug Fixes

* fix(charts): AreaChart labels a text x axis (TSK-3775)


## [3.13.2](https://github.com/heyramzi/ui/compare/ui-v3.13.1...ui-v3.13.2) (2026-11-25)

### Bug Fixes

* fix(inbox): the card's meta row drops an agent fact with no name, and the project chip draws its trimmed name (TSK-3615)


## [3.13.1](https://github.com/heyramzi/ui/compare/ui-v3.13.0...ui-v3.13.1) (2026-11-25)

### Bug Fixes

* fix(inbox): a first message's draft reads Your message, a reply's Your reply (TSK-3600)


## [3.13.0](https://github.com/heyramzi/ui/compare/ui-v3.12.0...ui-v3.13.0) (2026-11-25)

### Features

* feat(inbox): a draft's card shows Replying to and Your reply (TSK-3600)


## [3.12.0](https://github.com/heyramzi/ui/compare/ui-v3.11.0...ui-v3.12.0) (2026-11-25)

### Features

* feat(inbox): Needs you and For info tabs replace All and Needs you (TSK-3593)


## [3.11.0](https://github.com/heyramzi/ui/compare/ui-v3.10.0...ui-v3.11.0) (2026-11-19)

### Changes

* `SectionCard` is `DetailPanel` underneath (TSK-2309). Its props (`title`, `actions`, `flush`, `class`) work as before, and the title stays an `h3`. The look moves to the panel's: a 44px header (was 56px), the title in the panel's small label style, a flat hairline box with no card shadow, and 16px body padding at every width (was 24px from `sm`). Screenshot pages that use it after the bump. A page that needs the bigger title keeps a `SectionHeader` above a `DetailPanel`.
* `DetailPanel` takes `heading` (2 to 6) to make its label a heading at that level. `SectionCard` passes 3.
* `Toolbar` draws `ListPageShell`'s toolbar row, so both fold by measured width, where `Toolbar` used a container query. All its props keep working, and `closeSearchLabel` is new. In a narrow pane the tabs and the view switch open a `Picker` (was a radio menu), and search becomes an icon that opens the field across the row (was a popover). The tabs and view switch now sit at the right with the actions, as on a list page. A test that looked for the `@max-2xl/toolbar:hidden` copies finds one copy of each control now.

### Features

* feat(toolbar): Toolbar draws the ListPageShell row, folded menus open a Picker (TSK-2309)
* feat(section-card): SectionCard is Panel underneath (TSK-2309)

### Bug Fixes

* fix(segmented): a folded filter's trigger name carries the count it shows (TSK-3181)


## [3.10.0](https://github.com/heyramzi/ui/compare/ui-v3.9.3...ui-v3.10.0) (2026-11-17)

### Changes

* The canvas needs `@xyflow/svelte` 2: the peer range is now `^2.0.1`. Move the host to `@xyflow/svelte@^2.0.1` in the same change as this release, or pnpm reports an unmet peer and the board runs two copies of xyflow.
* xyflow 2 renamed `useStore` to `useSvelteFlowStore`, dropped the setters on `useNodes` and `useEdges` (call `updateNode` or `updateEdge` from `useSvelteFlow`), and reads a number in `fitViewOptions.padding` as pixels: pass a percentage string such as `'10%'` where a host passed `0.2`. The xyflow 2.0.0 changelog lists the rest.
* xyflow 2 gives the board `color-scheme: light dark`, so a light page on a dark system drew a dark board. `canvas-ui.css` now sets the board's scheme from the page's `.dark` class, unless the host passes `forceColorMode`.

### Bug Fixes

* fix(deps): every dependency to latest, @xyflow/svelte 2 and jsdom 31 (TSK-3088)


## [3.9.3](https://github.com/heyramzi/ui/compare/ui-v3.9.2...ui-v3.9.3) (2026-11-16)

### Bug Fixes

* fix(ui): chart clip rects never get a negative size when drawn hidden (TSK-3005)


## [3.9.2](https://github.com/heyramzi/ui/compare/ui-v3.9.1...ui-v3.9.2) (2026-11-16)

### Bug Fixes

* fix(ui): tour backdrop dims the whole page after scrolling to a step (TSK-3004)


## [3.9.1](https://github.com/heyramzi/ui/compare/ui-v3.9.0...ui-v3.9.1) (2026-11-15)

### Bug Fixes

* fix(ui): links built from data drop javascript: and vbscript: hrefs, and a url field links only http, https or mailto (TSK-2895)


## [3.9.0](https://github.com/heyramzi/ui/compare/ui-v3.8.0...ui-v3.9.0) (2026-11-12)

### Features

* feat(ui): built-in accessible labels take a prop, closeLabel on sheet and dialog (TSK-2735)

### Bug Fixes

* fix(ui): AlertDialog.Cancel est type=button par défaut, comme Dialog.Close (TSK-2744)


## [3.8.0](https://github.com/heyramzi/ui/compare/ui-v3.7.1...ui-v3.8.0) (2026-11-12)

### Features

* feat(ui): file-drop-zone, a drop zone over a real file input (TSK-2686)
* feat(ui): port shadcn-svelte's latest moves, track kbd, split usage snippets (TSK-2402)

### Bug Fixes

* fix(ui): file-drop-zone icons hidden from screen readers (TSK-2686)
* fix(ui): file-drop-zone thumbnails render with their src set (TSK-2686)
* fix(ui): a pack no longer leaves scripts/lib/svelte-modules.d.mts behind (TSK-2605)


## [3.7.1](https://github.com/heyramzi/ui/compare/ui-v3.7.0...ui-v3.7.1) (2026-11-12)

### Bug Fixes

* fix(ui): a consumer's dev server prebundles the package with no config (TSK-2605)

### Performance

* perf(canvas): pen nodes write their names in one batch, not one board redraw each (TSK-1131)


## [3.7.0](https://github.com/heyramzi/ui/compare/ui-v3.6.0...ui-v3.7.0) (2026-11-12)

### Features

* feat(ui): OpenIn is chip or button, InteractiveHoverButton is default or sm (TSK-2381)


## [3.6.0](https://github.com/heyramzi/ui/compare/ui-v3.5.0...ui-v3.6.0) (2026-11-11)

### Features

* feat(ui): ChatGptWindow and ClaudeWindow draw a ChatGPT or Claude conversation for a product page (TSK-2605)

### Bug Fixes

* fix(ui): the chat windows' labels live in labels.ts and the ChatGPT placeholder passes contrast (TSK-2605)


## [3.5.0](https://github.com/heyramzi/ui/compare/ui-v3.4.0...ui-v3.5.0) (2026-11-11)

### Features

* feat(ui): Flag draws a country's flag from its ISO code, served by flagAssets() (TSK-2589)

### Bug Fixes

* fix(ui): flagAssets() no longer hands Vite a post hook that crashes the server (TSK-2589)
* fix(ui): printPage waits for lazy and loading images before calling them broken
* fix(security): htmlToPlainText parses with DOMParser, not a live div (TSK-2499)


## [3.4.0](https://github.com/heyramzi/ui/compare/ui-v3.3.1...ui-v3.4.0) (2026-11-11)

### Features

* feat(ui): DocumentView renders a parsed page inline, no iframe (TSK-2417)

### Bug Fixes

* fix(ui): DocumentView styles sit in the components layer (TSK-2417)
* fix(charts): clip the screen-reader table in a div so it can't widen the page


## [3.3.1](https://github.com/heyramzi/ui/compare/ui-v3.3.0...ui-v3.3.1) (2026-11-10)

### Bug Fixes

* fix(ui): list-page toolbar folds under reduced motion too (TSK-2121)
* fix(ui): list-page toolbar stays one row, folding filters and search instead of wrapping (TSK-2121)


## [3.3.0](https://github.com/heyramzi/ui/compare/ui-v3.2.0...ui-v3.3.0) (2026-11-10)

### Features

* feat(ui): drawer on vaul-svelte, with its page (TSK-2207)


## [3.2.0](https://github.com/heyramzi/ui/compare/ui-v3.1.0...ui-v3.2.0) (2026-11-10)

### Changes

* `TagsInput` opens its suggestions in a portal on Bits UI's `Combobox`, so a parent with `overflow: hidden` no longer cuts the list off, and with `free` set the box is a plain text field instead of a combobox.
* `FilterPopover` is a menu on Bits UI's `DropdownMenu` and `FilterItem` a checkable menu item: arrows, Home, End and a letter move through the options. A plain button placed inside `FilterPopover` is no longer reachable by keyboard, so make it a `FilterItem`.
* `SegmentedFilter` is one Tab stop with arrow keys, and its segments announce as radios. The canvas tool rail, style bar and style panel, the deck controls and the editor toolbar are Bits UI toolbars: one Tab stop each, arrows inside.
* `RichEditor` toolbar buttons are named without their shortcut (`Bold`, not `Bold (Cmd+B)`); the shortcut shows in a tooltip. Headings announce as radios. The link field opens in a popover under the link button.
* `RichEditor` asks for an image or video link in a dialog instead of `window.prompt()`, shows a bad link's error under the field, and refuses a `javascript:` image link.
* The image toolbar flips below the image when there's no room above and can be reached with Tab.
* `ThemeToggle` with `variant="slide"` is a switch; its default name is `Dark mode`.
* `GroupedList` headers move with the arrow keys. `TaskList` groups, the kanban hidden rail and "Show more", `TableView` group headers and the inbox snooze button name what they control.
* `TimeTracker` shows its budget as a meter and two trackers on one page no longer share an id.
* `Legend` rows are plain list items and no longer take a Tab stop; hovering one still reports `hoveredIndex`.
* `Picker` takes an array `value` for a multi-select that stays open after a pick.
* Dashboard `hint` texts on `RatingChip` and `DataTable` open as tooltips on keyboard focus.

### Fixes

* Opening the `TimeTracker` popover threw `props_invalid_value` and blanked the tracker.
* `RichEditor` toolbar buttons kept their old pressed state after an edit.
* The canvas keeps focus on a node after Esc, so tool letters keep working.

### Features

* feat(ui): button-group, input-group, item, pagination and native-select from shadcn-svelte, with combobox and date-picker pages (TSK-2207)

### Bug Fixes

* fix(ui): a pagination link is a square icon button, the kit has no icon size (TSK-2207)
* fix(work-parts): the group head is a span, so it is valid inside a toggle button (TSK-2309)
* fix(swaps): the style panel ignores a deselect, the task-list fold keeps inert off the spread element, a spec cast goes through unknown (TSK-2309)
* fix(a11y): TableView group headers and the inbox snooze button name what they open (TSK-2309)
* fix(canvas): focus stays on a node after Esc in every host, not just the demo (TSK-2309)
* fix(site): the time tracker reads its total after declaring it, and the home-load script typechecks (TSK-2310)
* fix(a11y): 9 pages off the axe allowlist, which is now empty (TSK-2310)


## [3.1.0](https://github.com/heyramzi/ui/compare/ui-v3.0.0...ui-v3.1.0) (2026-11-10)

### Features

* feat(charts): a series can sit on a right-hand axis with its own scale (TSK-2314)

### Bug Fixes

* fix(slides): the deck accent follows the deck scheme, not the page theme; CI builds review before verify (TSK-2310)
* fix(slides): the overview zooms out and back in, numbers sit below tiles, accent follows the app; canvas .svelte subpaths resolve types again (TSK-2314)


## [3.0.0](https://github.com/heyramzi/ui/compare/ui-v2.24.0...ui-v3.0.0) (2026-11-10)

### Breaking changes

`node ~/Studio/vibe-kit/scripts/ui-upgrade-codemod.mjs <dir>` rewrites the mechanical cases and lists the rest.

* Kit CSS sits in Tailwind's `components` layer. A class you pass to a kit part now beats the part's own styles, so a stale `bg-*`, `rounded-*` or `p-*` left on a kit part will show. Screenshot your main pages after the bump.
* Change callbacks are `on<Prop>Change`: `onValueChange` on `StarRatingInput` and `TagsInput`, `onContentChange` on `RichEditor` and `DocEditorPage`, `onDocChange` on `InlineEditor`, `onTitleChange` for `ontitle`, `onIndexChange` on `Deck`, `onModeChange` on `ThemeProvider`, `onDatesChange` on `TaskGantt`, `onHoveredIndexChange` on `Legend` and `RingChart`, `onShowAuthorNamesChange` on `EditedChip`.
* `SidePanel` takes `onOpenChange(open)` in place of `onClose()`.
* Every other callback is camelCase: `onSelect`, `onRemove`, `onCopyLink`, `onExit`, `onReady`, `onVerdict` and the `DocMenu` actions (`onMove`, `onDelete` and the rest).
* The package root is gone. Import effects from `./effects/<name>`, all as named exports: `import { Marquee } from "@heyramzi/ui/effects/marquee"`. `./border-beam` and `./theme-toggle` are gone too.
* The flat `./ai` barrel is gone. Each part comes from its folder: `./ai/prompt-input`, `./ai/confirmation`, `./ai/typing-dots` and the rest.
* One path per name: `DataPanel` is `DetailPanel` from `./components/list-page`, `SectionLabel` comes from `./components/section-header`, `CountChip` from `./components/chip`, `ToolbarSearch` from `./components/list-page`, `revealTheme` from `./lib/theme-transition.js`, `PILL_TINT` is `TONE_TINT` from `./lib/tone.js`, `tryCatch` comes from `./lib/result.js`, and the `Inbox*` types, `InboxItem` and `InboxVerdict` come from `./work/inbox`.
* `./work/kanban`, `./work/list`, `./work/gantt`, `./work/time`, `./work/detail`, `./editor/serializer`, `./onboarding/stores` and `./lib/*` without `.js` are gone. Use `./work`, `./editor`, `./onboarding` and `./lib/<name>.js`.
* The demos left the package: `./work/demo`, `./work/docs-demo.svelte`, `./work/detail-demo.svelte`, `./record/demo.svelte`, `./slides/demo`, `./slides/demo-slides`, `./onboarding/demo` and `./agents/demo.svelte`. They live on the docs site.
* `./design` now loads the same craft and primitives CSS as `./tokens.css`, without the palette. Radii step 6, 10, 14, 18 and 22px, so controls, cards and overlays round a little more.
* The Sidebar shortcut moved from Cmd/Ctrl+S to Cmd/Ctrl+B, and it no longer fires while you type in a field.
* `StarRatingInput` is one slider on Bits UI's `RatingGroup`: arrow keys change the value and report each step, so don't move to the next screen on the first change.
* `.shadow-soft*` are Tailwind utilities, so `hover:shadow-soft-md` works.

### Accessibility

* Hold to confirm completes with Space or Enter held, and a screen reader's activate arms it, then confirms on a second press.
* Kanban, task list, gantt, thread, triage and the list page keep focus after a move, save, delete or close, and announce the result.
* Charts are named and summarised, hold a hidden data table and step their tooltip with the arrow keys.
* The picker's keys work without its search box, every tag in the tags input is removable from the keyboard, sortable headers hold a real button, and row menus open with Shift+F10.
* Every decorative icon is hidden from screen readers, and code blocks use the `light-plus` and `dark-plus` themes with a 4.5:1 contrast floor.

### Features

* feat(ui): the tarball ships a .svelte.d.ts beside every component (TSK-2283)
* feat(ui): every export has one public path and one name (TSK-2205)
* feat(ui): ./design loads the tokens craft and primitives CSS (TSK-2205)
* feat(ui): kit CSS sits in the components layer (TSK-2205)
* feat(site): home opens on live parts, dashboard demo reads as a real screen (TSK-2205)

### Bug Fixes

* fix(ui): the tour card fades in with a transition, not a keyframe (TSK-2205)
* fix(ui): clear the push gate hits in the layered canvas and kanban blocks (TSK-2205)
* fix(ui): clear the ui-rules hits in the stylesheets the layer change touched (TSK-2205)
* fix(a11y): canvas nodes are named, tool letters and Delete work (TSK-2205)
* fix(a11y): an agent avatar with onclick is a button (TSK-2205)
* fix(a11y): editor Cmd+K, slash menu active option, image align by keyboard (TSK-2205)
* fix(a11y): generation progress is a progressbar with a live step, the busy badge says so, and a lone status icon can be named (TSK-2205)
* fix(a11y): names for the attachment trigger and action and the Suggestions group, and no doubled or stray readings in Mark and LanguageFlag (TSK-2205)
* fix(a11y): the code block's focus ring is inset, and the toolbar search box is named (TSK-2205)
* fix(a11y): thread moves focus into the editor, back to what opened it, and to the next comment after a delete (TSK-2205)
* fix(a11y): stacked list page and the doc page's narrow menu move focus in and back to their trigger (TSK-2205)
* fix(a11y): every tag in the tags input is removable from the keyboard, and adds and removes are announced (TSK-2205)
* fix(a11y): a deck hears keys only from focus inside it or in fullscreen (TSK-2205)
* fix(a11y): sortable heads hold a real button, a clickable row gets a named button, and Shift+F10 opens a row menu (TSK-2205)
* fix(a11y): triage keeps focus through pick, cancel, a busy run and a card leaving the queue (TSK-2205)
* fix(a11y): marquee copies are inert and focus inside pauses it (TSK-2205)
* fix(a11y): charts are named, summarised and keyboard steppable (TSK-2205)
* fix(a11y): task list and gantt keep focus and announce keyboard moves, cards and rows are named by their text (TSK-2205)
* fix(a11y): the star rating is Bits UI's RatingGroup slider, so arrows, Home and End work and zero is reachable (TSK-2205)
* fix(a11y): focus stays put after the AI button, the scroll button and Confirmation act, and Confirmation is live before its result (TSK-2205)
* fix(trace): split the glued class so pending lines dim, and a test fails any glued data or aria variant (TSK-2205)
* fix(hold-to-confirm): a screen reader's activate arms it and a second press confirms (TSK-2205)
* fix(sidebar): the shortcut is Cmd/Ctrl+B like shadcn and skips fields, the trigger reports aria-expanded and aria-controls (TSK-2205)
* fix(prompt-input): Enter mid-reply no longer throws on the Stop button, and the textarea gets a label prop (TSK-2205)
* fix(picker): focus goes to the list without a search box, so Command's own arrows, Home, End and Enter work, plus letter typeahead (TSK-2205)
* fix(a11y): decorative Phosphor icons are aria-hidden, and a test keeps them that way (TSK-2205)
* fix(a11y): 24px targets on the small star rating and timeline link, scroll regions take focus (TSK-2205)
* fix(a11y): destructive, muted and code text clears 4.5:1 in the kit (TSK-2205)
* fix(a11y): destructive and muted text in kit parts clears AA (TSK-2205)
* fix(a11y): hold-to-confirm survives key repeat, kanban keeps focus on a moved card, names for every control axe flagged (TSK-2205)


## [2.24.0](https://github.com/heyramzi/ui/compare/ui-v2.23.0...ui-v2.24.0) (2026-11-09)

### Breaking changes

`node ~/Studio/vibe-kit/scripts/ui-upgrade-codemod.mjs <dir>` rewrites the mechanical cases and lists the rest.

* `Icon` is gone from `./components/icon` (`Svg` stays). Render the Phosphor component itself: `<Icon icon={Bell} />` becomes `<Bell size={24} />`. Icon defaulted to 24.
* `LocaleSwitch` is gone. Use `SegmentedFilter` with `image: LANGUAGE_FLAGS.en`, from `./components/language-flag`, `onValueChange` for `onchange`, and `block={false}`.
* `ThinkingDots` is gone. Use `<TypingDots label="Thinking" />`; with no label it draws bare dots and no `role="status"`.
* `DetailEmpty`, `RailEmpty` and `DashboardEmpty` are gone. Use `EmptyState` from `./components/list-page`: `surface="card" class="h-full"`, `size="sm" class="h-full"` with `hint` renamed `description`, and `surface="dashed"`.
* `ConfirmationRequest`, `Accepted`, `Rejected` and `Failed` are one `ConfirmationState` with `when="requested" | "accepted" | "rejected" | "failed"`. The type that had that name is now `ConfirmationKind`.
* The dashboard `DataTable` binds one `sort: SortState` (`{ key, direction }`) in place of `sortKey` and `descending`.
* `TradeIcon`, `./icons/trades` and the `@tabler/icons-svelte-runes` peer are gone. No app used them.
* `TaskThread`, `TaskProperty` and `TaskComment` left `./work`: `TaskDetail` renders `Thread`, with `onPostComment` for `onSend` and a `threadLabels` prop.
* `DataSortHead` left `./charts/dashboard`, and `./work/presets/sales` is no longer exported.

### Changes

* One `lib/dates.ts`, one tone tint table in `lib/tone.ts`, one chart `valueTick`, one `CountChip` (a pill everywhere), one `SortableHead`, and `DataPanel` and `DetailPanel` share one panel.
* Rating chips and "good" stat text take the shared tone colours.

### Bug Fixes

* fix(effects): gate the marquee hover pause to fine pointers, shorter comments (TSK-2181)
* fix(effects): gallery previews for marquee, spotlight, animated beam and progressive blur (TSK-2181)
* fix(ui): numeric sortable heads sit on the same line as the rest (TSK-2171)
* fix(ui): doc anchors copy through copyText, ConfirmationFailed joins the ai barrel (TSK-2171)
* fix(canvas): demo text fits one line and the credit clears the rail on a phone (TSK-2143)
* fix(charts): time series comparison line draws from the series palette (TSK-2143)


## [2.23.0](https://github.com/heyramzi/ui/compare/ui-v2.22.1...ui-v2.23.0) (2026-11-09)

### Features

* feat(triage): the triage module (plan, task, queue) with its demo and export (TSK-2143)

### Bug Fixes

* fix(canvas): toolbar buttons press to 0.96, inside the press-scale floor (TSK-2143)
* fix(command): the palette surface is opaque, page text no longer shows through (TSK-2143)
* fix(editor): open the slash menu only after a space or at line start, let Enter through with no match (TSK-2143)
* fix(canvas): a rebase merges deleting a card that has an arrow, and a delete both sides made (TSK-2143)
* fix(editor): drop unsafe link and image URLs before the renderer's {@html} (TSK-2143)
* fix(ui): chart series palette, lighter scrim, control height, canvas and board fixes (TSK-2143)

### Performance

* perf(site): navigation reads a small section list, each page loads its own demo (TSK-2143)


## [2.22.1](https://github.com/heyramzi/ui/compare/ui-v2.22.0...ui-v2.22.1) (2026-11-09)

### Performance

* perf(canvas): the dot grid paints only the strip a pan uncovers (TSK-1131)


## [2.22.0](https://github.com/heyramzi/ui/compare/ui-v2.21.1...ui-v2.22.0) (2026-11-09)

### Features

* feat(ui): list-page toolbar folds its tabs into a dropdown instead of wrapping (TSK-2121)


## [2.21.1](https://github.com/heyramzi/ui/compare/ui-v2.21.0...ui-v2.21.1) (2026-11-04)

### Bug Fixes

* fix(ui): named values re-exported from .svelte move to .ts modules (TSK-1839)


## [2.21.0](https://github.com/heyramzi/ui/compare/ui-v2.20.0...ui-v2.21.0) (2026-11-04)

### Features

* feat(ui): craft refresh, the shared look on one token layer (TSK-1794)


## [2.20.0](https://github.com/heyramzi/ui/compare/ui-v2.19.3...ui-v2.20.0) (2026-11-04)

### Features

* feat(ui): row-action and hover-row show a row's actions on hover, keyboard focus and touch (TSK-1764)


## [2.19.3](https://github.com/heyramzi/ui/compare/ui-v2.19.2...ui-v2.19.3) (2026-11-04)

### Bug Fixes

* fix(ui): a lone tone badge in an InfoList row keeps its own width (TSK-1764)


## [2.19.2](https://github.com/heyramzi/ui/compare/ui-v2.19.1...ui-v2.19.2) (2026-11-04)

### Bug Fixes

* fix(ui): InfoList list rows put the label beside its value again (TSK-1764)


## [2.19.1](https://github.com/heyramzi/ui/compare/ui-v2.19.0...ui-v2.19.1) (2026-11-03)

### Bug Fixes

* fix(charts): each chart loads its own tokens, so a stat tile keeps its card edge (TSK-1665)


## [2.19.0](https://github.com/heyramzi/ui/compare/ui-v2.18.0...ui-v2.19.0) (2026-11-03)

### Features

* feat(segmented): iconOnly draws an option's mark alone, its label on hover (TSK-1679)
* feat(ui): opt-in interaction sounds from cuelume (TSK-1650)


## [2.18.0](https://github.com/heyramzi/ui/compare/ui-v2.17.0...ui-v2.18.0) (2026-11-02)

### Features

* initial publish from this repo


## [2.17.0](https://github.com/heyramzi/ui/compare/ui-v2.16.1...ui-v2.17.0) (2026-11-02)

### Features

* feat(thread): host-drawn entries in the timeline and a footer above the composer


## [2.16.1](https://github.com/heyramzi/ui/compare/ui-v2.16.0...ui-v2.16.1) (2026-11-02)

### Bug Fixes

* fix(thread): a heading prop for a tab-named thread, and long words wrap


## [2.16.0](https://github.com/heyramzi/ui/compare/ui-v2.15.1...ui-v2.16.0) (2026-11-02)

### Features

* feat(record): RecordRail, a record's side rail split into tabs

### Bug Fixes

* fix(work): a shut kanban fold contains its cards sr-only labels


## [2.15.1](https://github.com/heyramzi/ui/compare/ui-v2.15.0...ui-v2.15.1) (2026-11-02)

### Bug Fixes

* fix(ui): commit lib/motion.ts, which kanban-board-state, task-list and charts/motion import


## [2.15.0](https://github.com/heyramzi/ui/compare/ui-v2.14.0...ui-v2.15.0) (2026-11-02)

### Features

* feat(work): kanban columns share the board's width, 280 to 420px (TSK-1563)

### Bug Fixes

* fix(ui): smoothed charts draw a missing day as a gap, and a year as a 28-day average (TSK-1562)
* fix(work): the column fold caret shows only while the column is hovered


## [2.14.0](https://github.com/heyramzi/ui/compare/ui-v2.13.0...ui-v2.14.0) (2026-11-02)

### Features

* feat(work): kanban columns fold to 5 cards, open one lane or the whole column (TSK-1563)

### Bug Fixes

* fix(ui): a smoothed point names itself in the hover readout (TSK-1562)


## [2.13.0](https://github.com/heyramzi/ui/compare/ui-v2.12.0...ui-v2.13.0) (2026-11-02)

### Features

* feat(ui): charts smooth the drawn line by the window shown (TSK-1562)
* feat(ui): TagChip and the work parts, with their site demos


## [2.12.0](https://github.com/heyramzi/ui/compare/ui-v2.11.2...ui-v2.12.0) (2026-10-30)

### Features

* feat(ui): TableView draws no frame by default, and craft.css ships --text-2xs

### Bug Fixes

* fix(charts): a chip beside a tile label no longer pushes its value down


## [2.11.2](https://github.com/heyramzi/ui/compare/ui-v2.11.1...ui-v2.11.2) (2026-10-28)

### Bug Fixes

* fix(ui): editor markdown reads every token safely, so a consumer with noUncheckedIndexedAccess typechecks
* fix(ui): text-swap resolves to source under Svelte, like the effects subpaths
* fix(ui): rail titles get the width the hover actions held back
* fix(ui): the master-detail pane no longer clips the top edge of a card


## [2.11.1](https://github.com/heyramzi/ui/compare/ui-v2.11.0...ui-v2.11.1) (2026-10-28)

### Bug Fixes

* fix(tags-input): clicking the field opens it in Chrome


## [2.11.0](https://github.com/heyramzi/ui/compare/ui-v2.10.1...ui-v2.11.0) (2026-10-28)

### Features

* feat(tags-input): a free mode adds what's typed, with no options menu


## [2.10.1](https://github.com/heyramzi/ui/compare/ui-v2.10.0...ui-v2.10.1) (2026-10-26)

### Bug Fixes

* fix(ui): StatusDot's progress pie starts at 12 o'clock


## [2.10.0](https://github.com/heyramzi/ui/compare/ui-v2.9.0...ui-v2.10.0) (2026-10-26)

### Features

* feat(ui): ship a built dist so plain Node can load the TypeScript entries

### Bug Fixes

* fix(ui): toolbar triggers get the outline button's edge and a card fill
* fix(ui): point the record demo data's links at the page
* fix(ui): point the record demo's breadcrumbs at the page


## [2.9.0](https://github.com/heyramzi/ui/compare/ui-v2.8.0...ui-v2.9.0) (2026-10-23)

### Breaking changes

* feat(ui)!: `./tasks` is now `./work`, since the module holds docs as well as tasks, and no `./tasks` subpath resolves. Swap `@heyramzi/ui/tasks` for `@heyramzi/ui/work` (`/kanban`, `/list`, `/gantt`, `/time`, `/inbox`, `/detail`, `/presets/sales` keep their tails). The moved names leave it: `StatusBadge`, `StatusDot`, `StatusIcon`, `defineStatuses` and their types come from `@heyramzi/ui/status`, `SidePanel` and `PanelStat` from `@heyramzi/ui/panel`, the record shell from `@heyramzi/ui/record`. `tasks/status` → `import { StatusBadge } from "@heyramzi/ui/status"`, `tasks/status-dot` → `{ StatusDot }`, `tasks/statuses` → `{ defineStatuses }`, `tasks/side-panel` → `import { SidePanel } from "@heyramzi/ui/panel"`, `tasks/record-demo.svelte` → `record/demo.svelte`. The site page moved from `/tasks` to `/work`, and `/tasks` redirects

### Features

* feat(thread): events between comments, long bodies fold, and the inbox draws its thread through it
* feat(ui): rename the tasks subpaths to work

### Bug Fixes

* fix(ui): hover styles only on hover devices, unitless line heights, and default dates take a locale


## [2.8.0](https://github.com/heyramzi/ui/compare/ui-v2.7.0...ui-v2.8.0) (2026-10-23)

### Features

* feat(ui)!: keep UI motion under 300ms; very-slow splits into overlay and loop


## [2.7.0](https://github.com/heyramzi/ui/compare/ui-v2.6.0...ui-v2.7.0) (2026-10-23)

### Features

* feat(ui): brand settings take primary colors for the key button, light and dark


## [2.6.0](https://github.com/heyramzi/ui/compare/ui-v2.5.0...ui-v2.6.0) (2026-10-23)

### Features

* feat(ui): InfoList takes layout="row", a read-only band of items with term, content and action snippets


## [2.5.0](https://github.com/heyramzi/ui/compare/ui-v2.4.0...ui-v2.5.0) (2026-10-23)

### Features

* feat(ui): AreaChart takes a resting headline, like a period total, shown until a point is hovered


## [2.4.0](https://github.com/heyramzi/ui/compare/ui-v2.3.0...ui-v2.4.0) (2026-10-23)

### Features

* feat(ui): TableView takes onRowLink for in-place row links, and a null group key draws no header


## [2.3.0](https://github.com/heyramzi/ui/compare/ui-v2.2.0...ui-v2.3.0) (2026-10-22)

### Features

* feat(ui): TableView takes sortable heads, row links, selection, row menus, groups, sub-rows and loading rows


## [2.2.0](https://github.com/heyramzi/ui/compare/ui-v2.1.0...ui-v2.2.0) (2026-10-22)

### Features

* feat(ui): one inbox, built on the list-page kit

### Bug Fixes

* fix(ui): gate raw hover styles behind the hover media query


## [2.1.0](https://github.com/heyramzi/ui/compare/ui-v2.0.1...ui-v2.1.0) (2026-10-22)

### Features

* feat(ui): status, panel, record, thread and threaded inbox subpaths


## [2.0.1](https://github.com/heyramzi/ui/compare/ui-v2.0.0...ui-v2.0.1) (2026-10-22)

### Bug Fixes

* fix(ui): stop the rich editor rebuilding in a loop when an app feeds its output back as content


## [2.0.0](https://github.com/heyramzi/ui/compare/ui-v1.54.2...ui-v2.0.0) (2026-10-21)

### Features

* feat(ui): tasks, charts, slides, editor, onboarding and canvas become subpaths of ui

### Bug Fixes

* fix(ui): raw :hover in canvas, gantt and Segmented only fires where a pointer hovers


## [1.54.2](https://github.com/heyramzi/ui/compare/ui-v1.54.1...ui-v1.54.2) (2026-10-21)

### Bug Fixes

* fix(ui): ThemeToggle names the properties it animates and grows its icon from 90%
* fix(ui): install without the private @heyramzi/utils


## [1.54.1](https://github.com/heyramzi/ui/compare/ui-v1.54.0...ui-v1.54.1) (2026-10-21)

### Bug Fixes

* fix(ui): FieldRow matches a touch-sized Button with a 44px input on a coarse pointer


## [1.54.0](https://github.com/heyramzi/ui/compare/ui-v1.53.1...ui-v1.54.0) (2026-10-21)

### Features

* feat(ui): field-row, section-card, section-header, table-view, docs and theme components; contrast fixes; Progress tone; Button text variant
* feat(ui): `shadcn/progress` takes `tone`, the fill's colour on the severity scale; `shadcn/button` has a `text` variant for quiet text that opens an editor, which wraps to its lines and keeps a 44px touch height; `SegmentedFilter` takes `max="none"` to never fold a tail into a menu

### Touch and contrast

* feat(ui): on a coarse pointer every control a list page's toolbar draws is 44px: `Input`, `ToolbarSearch`, `toolbarTriggerClass` (the Filters and Display triggers), `Picker` triggers and the pill and underline tracks of `components/segmented`. The pill track keeps its look: the border becomes a ring drawn over a 44px well, and the sliding pill keeps its gap inside it
* feat(ui): `Checkbox` hit box is 44px on a coarse pointer (it was 38px)
* feat(ui): a link inside a `TableCell` gets a 44px hit area on a coarse pointer, unless the link positions itself
* feat(ui): `TableCell` sets `tabular-nums`, so a date or price column lines up in every table
* feat(ui): tokens `--color-cat-cyan-ink`, `-teal-ink`, `-purple-ink`, `-amber-ink`, `--color-success-ink` and `--color-destructive-ink` (text and icon colours that clear AA on their own tint in both themes), so `text-destructive-ink` is a utility
* fix(ui): the destructive `Badge` variant and the destructive tone chip use `text-destructive-ink` (3.6:1 became 4.5:1 or better)
* fix(ui): the sidebar group label is `text-sidebar-foreground/90` (3.3:1 at 70%)
* fix(ui): `SortableHead`'s unsorted caret is `text-muted-foreground/75` (2.3:1 at 50%, an icon needs 3:1)

### New components

* feat(ui): `components/theme` (`ThemeProvider`, and `mode`, `userPrefersMode`, `setMode`, `toggleMode`, `resetMode` from mode-watcher), the one light and dark system: mount the provider once, no cookie or boot script; `initial` seeds a browser with nothing stored and `onChange` fires on a person's choice so an app can save it on its server
* fix(ui): `shadcn/dropdown-menu` and `shadcn/context-menu` separators hide when they lead, trail or follow another separator, so a conditional group that draws nothing no longer leaves a double line
* feat(ui): `components/section-card` (`SectionCard`), `components/section-header` (`SectionHeader`), `components/field-row` (`FieldRow`) and `components/table-view` (`TableView`), the settings and read-only table pieces apps kept rewriting
* feat(ui): `components/docs` (`DocPage`, `OnThisPage`, `ScrollSpy`), one page anatomy for documentation

### Bug Fixes

* fix(ui): raw :hover in the token primitives only fires where a pointer hovers


## [1.53.0](https://github.com/heyramzi/ui/compare/ui-v1.52.0...ui-v1.53.0) (2026-10-19)

_Released as 8.1.0 before the 19 Oct 2026 renumbering._

### Features

* feat(ui): AgentCast wakes the card under the pointer and names each agent once

### Bug Fixes

* fix(ui): AgentCast's hover border is gated to a fine pointer, so it doesn't stick after a tap
* fix(ui): agent avatars fade in once measured, pick their own ink, and repaint after the gate


## [1.52.0](https://github.com/heyramzi/ui/compare/ui-v1.51.0...ui-v1.52.0) (2026-10-16)

_Released as 8.0.0 before the 19 Oct 2026 renumbering._

### Breaking changes

* feat(ui)!: `./lib/*` resolves real files with types, and takes `.js` or no extension: `@heyramzi/ui/lib/layout.js`
* feat(ui)!: remove `lib/utils.ts`; import `cn`, `WithElementRef`, `WithoutChildren`, `Result` and `tryCatch` from `@heyramzi/utils`, and drop `clsx` and `tailwind-merge` as direct dependencies
* feat(ui)!: remove `Composer` and the `./ai` export `ComposerProps`; `PromptInput` takes its `error` and `accent`, and puts a leading control or a header inside `PromptInputBody`
* feat(ui)!: remove `viewTransitionReveal` and `animations/view-transition-reveal.ts`; `revealTheme` takes a click, an element or an `{ x, y }` point and injects the view-transition reset itself, so `ThemeToggle.css` no longer carries it
* feat(ui)!: remove the animation files `tabs-sliding`, `tooltip`, `accordion`, `skeleton-reveal`, `notification-badge`, `reasoning-stream`, `streaming-text`, `texts-reveal`, `icon-swap` and `panel`, since a component already owns each motion; the sheet slide is now `shadcn/sheet/sheet.css`, which the sheet imports itself
* feat(ui)!: `shadcn/calendar` defaults to `weekStartsOn={1}` and `fixedWeeks`, so weeks start on Monday and every month draws six rows
* feat(ui)!: `shadcn/code-block` `CopyButton` renders the shared copy control, so `size` is `default`, `md` (the default here) or `sm`, `variant` is `ghost` or `outline`, and the check holds for 1.4s instead of 2s
* feat(ui)!: `shadcn/alert` takes `role`, so a calm message can pass `status`
* feat(ui)!: `ImageComparison` drops `start`; the handle begins at `position` (default 50), and `hover` returns to that first value
* feat(ui)!: remove the `./lib/*.ts` export, so `@heyramzi/ui/lib/theme-transition.ts` no longer resolves; drop the extension or write `.js`
* feat(ui)!: `@lucide/svelte` is no longer a dependency; the breadcrumb, calendar, message scroller, radio group, sonner, trace, theme toggle and the showcase demos draw Phosphor icons, so a toast or a radio dot may sit a pixel differently

### Features

* feat(ui): a components folder with picker, segmented, mark and icon, computeCommandScore export and lib subpath exports
* feat(ui): `CopyButton` takes `variant="inline"` for a chip that sits in running text (the font and colour are the surrounding text's, the icon trails), and `announce="name"` to swap the button's own name to `copiedLabel` instead of a live region
* feat(ui): `shadcn/accordion` `AccordionTrigger` takes an `indicator` snippet that replaces the caret
* feat(ui): `lib/panel` exports `insetWellClass`, the inset well for a control block inside a panel
* feat(ui): `components/segmented`, one bordered track for tabs, a filter or nav links: `AnimatedTabs`, `SegmentedFilter`, `SegmentedNav`, `SectionRuns`, with a sliding pill on `lib/sliding-pill` and an overflow menu past six segments
* feat(ui): `components/picker` (`Picker`, `MarkPicker`), `components/mark`, `components/icon`
* feat(ui): `components/copy` (`CopyButton`, `copyText`, `copyRichText`, `Copied`), with a default accessible name
* feat(ui): `components/data-table`, `components/list-page` (a master-detail page kit; the section strip comes from `setSectionHost`), `components/hold-to-confirm`, `components/star-rating-input`, `components/svg`, `components/language-flag`, `components/locale-switch`
* feat(ui): `effects/theme-toggle` takes `variant="slide"`, a pill track with a thumb that moves between a sun and a moon, coloured by `--theme-toggle-*` custom properties on `class`
* feat(ui): `effects/magic-card`, a frosted card with a glow that follows the pointer, coloured by `--magic-card-glow`
* feat(ui): `components/open-in`, a link out to a tool that takes the tool's name, label and mark as a prop
* feat(ui): `effects/interactive-hover-button`, `ai/ai-button` and `ai/generation-progress`
* feat(ui): `shadcn/field` `SimpleField`: a label, a hint or an error and the control, with the message tied to the control by `aria-describedby`
* feat(ui): `shadcn/command` exports `computeCommandScore`
* feat(ui): `lib/tone` (`Tone`, `TONE_CLASS`, `TONE_TEXT`, `TONE_ICON`, `TONE_COLOR`)
* feat(ui): `shadcn/badge` takes `tone` (neutral, accent, info, success, warning, destructive), an outlined chip read from `TONE_CLASS`; it ignores `variant`
* feat(ui): `effects/reveal` exports the `onInView` action, which calls `onEnter` and `onLeave` as a node crosses the viewport, with `amount`, `margin` and `once`
* feat(ui): `effects/marquee` takes `speed` (px/s, measured from the track), `fade` (edge masks), `delay`, `style` and `overflowOnly`, which scrolls a line of text only while it is wider than its box; the repeated copies are `aria-hidden`
* feat(ui): `AnimatedTabs` takes `variant="underline"`: bare labels over a hairline with a travelling rule (colour it with `--segmented-rule`), the same height and overflow menu as the pill; a segment takes a `badge` note such as "Save 20%"
* feat(ui): `ImageComparison` takes a bindable `position`, `beforeBadge` and `afterBadge` snippets with `badgeEdge`, picture `sources` with `width` and `height` on each side, `eager` loading, a `hint` sweep on mount and brand hooks for the handle and grip (`--hr-compare-*`); the grip draws chevrons, the range steps by 1 and a vertical swipe still scrolls
* feat(ui): `NoticeBar` and the list-page empty states are built on `shadcn/alert` and `shadcn/empty`
* feat(ui): every busy state renders `shadcn/spinner`: the toast loader, the prompt submit and infinite scroll
* feat(rich-editor): new package `@heyramzi/rich-editor` 0.1.0, the Tiptap editor, renderer and Markdown bridge that were inside an app; a comparison table's winner cell carries `data-winner` as the first word of the cell, and a host colours its own products

### Bug Fixes

* fix(ui): Reasoning and ToggleGroup pass live props to their context, so svelte-check stops warning in linking apps
* fix(ui): svelte-check in a linking app reads the sources without the vite config


## [1.51.0](https://github.com/heyramzi/ui/compare/ui-v1.50.0...ui-v1.51.0) (2026-10-16)

_Released as 7.0.0 before the 19 Oct 2026 renumbering._

### Features

* feat(ui)!: shadcn CodeBlock, Trace and MessageScroller, and MessageScroller replaces ai/conversation
* feat(ui): a shadcn Kbd and KbdGroup, and revealTheme takes an easing
* feat(ui): tabs slide one shared pill, and the unused 1024px is-mobile copy goes
* feat(charts)!: the charts move out of @heyramzi/ui into @heyramzi/charts


## [1.50.0](https://github.com/heyramzi/ui/compare/ui-v1.49.1...ui-v1.50.0) (2026-10-16)

_Released as 6.1.0 before the 19 Oct 2026 renumbering._

### Features

* feat(ui): agents move into @heyramzi/ui/agents, draw is retired, marketing gets a site page


## [1.49.1](https://github.com/heyramzi/ui/releases/tag/ui-v1.49.1) (2026-10-14)

_Released as 6.0.1 before the 19 Oct 2026 renumbering._

### Bug Fixes

* fix(ui): the last overshoot curves settle on --ease-smooth-out


## 1.49.0 (2026-10-14)

_Released as 6.0.0 before the 19 Oct 2026 renumbering._

### Features

* feat(ui)!: retire --ease-bounce and --ease-bounce-strong


## 1.48.2 (2026-10-14)

_Released as 5.0.2 before the 19 Oct 2026 renumbering._

### Bug Fixes

* fix(ui): small controls keep a 32px hit area (44px on touch) without growing
* fix(ui): type errors in reasoning, conversation, charts and image-reveal; site check skips build/


## 1.48.1 (2026-10-09)

_Released as 5.0.1 before the 19 Oct 2026 renumbering._

### Bug Fixes

* fix(ui,marketing): accept any @heyramzi/utils 1.x from 1.3.3


## 1.48.0 (2026-10-09)

_Released as 5.0.0 before the 19 Oct 2026 renumbering._

### Breaking Changes

* `src/components`, 16 shadcn modules and 17 ai modules no product imported are deleted, along with forms and ports (upsys owns those now).
* `chat` is merged into `ai`: import Composer and the chat parts from `@heyramzi/ui/ai`.
* Only singletons stay peers; dep and peer ranges are realigned.

### Features

* feat(ui): one revealTheme helper, a 3-mode ThemeToggle and a bottom Sheet

### Bug Fixes

* fix(ui): strip control bytes before the Response link check and render images as links


## 1.47.1 (2026-10-07)

_Released as 4.7.1 before the 19 Oct 2026 renumbering._

### Bug Fixes

* fix(ui): keep server form helpers out of the client forms barrel


## 1.47.0 (2026-10-07)

_Released as 4.7.0 before the 19 Oct 2026 renumbering._

### Features

* feat(review): agent dock, layout library, pace pill and a pill radius token

### Bug Fixes

* fix(ui): stat card header overlap and the showcase nav trapping the wheel


## [1.46.0](https://github.com/heyramzi/vibe-kit/compare/ui-v1.45.0...ui-v1.46.0) (2026-10-06)

_Released as 4.6.0 before the 19 Oct 2026 renumbering._

### Features

* feat: move vibe-kit UI packages here, hub home page, private repo with password
* feat: initial Svelte 5 library: ui, kanban, status, agents, slides


## [1.45.0](https://github.com/heyramzi/vibe-kit/compare/ui-v1.44.1...ui-v1.45.0) (2026-10-01)

_Released as 4.5.0 before the 19 Oct 2026 renumbering._


### Features

* **claude:** add claude skills and references ([29137b5](https://github.com/heyramzi/vibe-kit/commit/29137b591a75e24fb2204740b793f063764fe2f3))
* **packages:** devtools, review ui, and studio library ([c0beedf](https://github.com/heyramzi/vibe-kit/commit/c0beedffd09b1e482e565e61fe498a15542ece7c))


## [1.44.1](https://github.com/heyramzi/vibe-kit/compare/ui-v1.44.0...ui-v1.44.1) (2026-09-29)

_Released as 4.4.1 before the 19 Oct 2026 renumbering._


### Bug Fixes

* **ui:** chart hover band centers on the dot and reaches a little less far ([0355693](https://github.com/heyramzi/vibe-kit/commit/03556939d411eff5c4538c622aac78affbc6d74d))


## [1.44.0](https://github.com/heyramzi/vibe-kit/compare/ui-v1.43.0...ui-v1.44.0) (2026-09-26)

_Released as 4.4.0 before the 19 Oct 2026 renumbering._


### Features

* **ui:** FaceIcon is Neuro, the bot-avatars face whose eyes read while it works ([a48c4d9](https://github.com/heyramzi/vibe-kit/commit/a48c4d9d6dfd11e63a734bdb41aa3a8f11c3d804))


### Bug Fixes

* **lint:** clear the errors that blocked every push ([e1f2ef7](https://github.com/heyramzi/vibe-kit/commit/e1f2ef7f8124a43d070f4d49178074c1a21887cf))


## [1.43.0](https://github.com/heyramzi/vibe-kit/compare/ui-v1.42.1...ui-v1.43.0) (2026-09-22)

_Released as 4.3.0 before the 19 Oct 2026 renumbering._


### Features

* **ui:** chart hover matches bklit-ui, and the line stops jittering ([8dc4354](https://github.com/heyramzi/vibe-kit/commit/8dc43549dc2c6b60688f48d5a87eabced1ad5627))


## [1.42.1](https://github.com/heyramzi/vibe-kit/compare/ui-v1.42.0...ui-v1.42.1) (2026-09-22)

_Released as 4.2.1 before the 19 Oct 2026 renumbering._


### Bug Fixes

* **ui:** publish with relative imports, so Vite consumers resolve the package ([838678c](https://github.com/heyramzi/vibe-kit/commit/838678c999fb15f7f11656ed4a6f2b17add9791d))


## [1.42.0](https://github.com/heyramzi/vibe-kit/compare/ui-v1.41.0...ui-v1.42.0) (2026-09-22)

_Released as 4.2.0 before the 19 Oct 2026 renumbering._


### Features

* **ui:** charts enter on one reveal, a faded crosshair and a springier tooltip ([989da69](https://github.com/heyramzi/vibe-kit/commit/989da693e639cef2e0513664b88f3b36eae88b08))


## [1.41.0](https://github.com/heyramzi/vibe-kit/compare/ui-v1.40.0...ui-v1.41.0) (2026-09-22)

_Released as 4.1.0 before the 19 Oct 2026 renumbering._


### Features

* **ui:** BarChart stacks series and colors each bar by its band ([cdeb958](https://github.com/heyramzi/vibe-kit/commit/cdeb958c50e4f5e1e661aae59d15b04dac5b53f1))


### Bug Fixes

* gate after path aliases ([f76b88a](https://github.com/heyramzi/vibe-kit/commit/f76b88ab65462d36083b0c92d1dbf5769e7b670d))


## [1.40.0](https://github.com/heyramzi/vibe-kit/compare/ui-v1.39.0...ui-v1.40.0) (2026-09-16)

_Released as 4.0.0 before the 19 Oct 2026 renumbering._


### ⚠ BREAKING CHANGES

* **ui:** LineChart no longer takes `fill` and Sparkline no longer takes `area`; delete the prop, the gradient is always drawn. `edgeFade` still controls the soft ends.

### Features

* **ui:** every LineChart and Sparkline draws its gradient fill ([d69ea5c](https://github.com/heyramzi/vibe-kit/commit/d69ea5c6af7b7cc8c0b649f306de42ca4ab0447f))


## [1.39.0](https://github.com/heyramzi/vibe-kit/compare/ui-v1.38.0...ui-v1.39.0) (2026-09-16)

_Released as 3.1.0 before the 19 Oct 2026 renumbering._


### Features

* **ui:** 24 symbols the Wavenote library and iPhone replicas draw, read off the Mac ([ecf0683](https://github.com/heyramzi/vibe-kit/commit/ecf06837271f8dda5408b73ae7ffe501611dcd21))


### Bug Fixes

* **ui:** oxfmt ne compte plus comme une retouche dans le sync ([51ebecc](https://github.com/heyramzi/vibe-kit/commit/51ebecc1815a26b71b15813c6b542ff2b9faa045))


## [1.38.0](https://github.com/heyramzi/vibe-kit/compare/ui-v1.37.0...ui-v1.38.0) (2026-09-14)

_Released as 3.0.0 before the 19 Oct 2026 renumbering._


### ⚠ BREAKING CHANGES

* **ui:** le kit change d'aspect. Les hauteurs, les ombres, les rayons et les icônes sont ceux d'upsys; un consommateur doit importer `@heyramzi/ui/design` et ajouter `@source "../node_modules/@heyramzi/ui/src";` à son app.css, sans quoi Tailwind ne génère aucune de ces classes.

### Features

* **ui:** le kit shadcn d'upsys monte ici, et upsys le réexporte ([f4d71e0](https://github.com/heyramzi/vibe-kit/commit/f4d71e03c7d651c94566af196e956d33cb441fef))


## [1.37.0](https://github.com/heyramzi/vibe-kit/compare/ui-v1.36.0...ui-v1.37.0) (2026-09-14)

_Released as 2.1.0 before the 19 Oct 2026 renumbering._


### Features

* **ui:** les trente-deux transitions gratuites et les scripts de synchronisation ([34ea17b](https://github.com/heyramzi/vibe-kit/commit/34ea17b7f9a8fffbbd2f882040fddc76298839ca))
* **ui:** the showcase holds the whole package, and the shadcn demos arrive by script ([3f5d300](https://github.com/heyramzi/vibe-kit/commit/3f5d300d163eab7c2d6f11d6304aa2197e043b23))


## [1.36.0](https://github.com/heyramzi/vibe-kit/compare/ui-v1.35.1...ui-v1.36.0) (2026-09-11)

_Released as 2.0.0 before the 19 Oct 2026 renumbering._


### ⚠ BREAKING CHANGES

* **ui:** `@heyramzi/ui/chat` n'exporte plus Message, MessageContent, MessageAvatar, MessageActions, MessageAction ni MessageCopy. Le remplacement est `@heyramzi/ui/shadcn/message` plus `@heyramzi/ui/shadcn/bubble` : `from="self"` devient `align="end"` et la bulle passe en `variant="default"`, `from="other"` devient `align="start"` en `variant="muted"`. Conversation, Composer et TypingDots ne bougent pas.
* **ui:** Button and InputGroup.Button no longer take `size="icon"`, `size="icon-sm"`, `size="icon-lg"`, `size="icon-xs"` or `size="cta"`; use the nearest height with the new `icon` prop (`size="sm" icon`). Button drops the `gradient`, `secondary` and `link` variants, and Sheet.Content drops `side="top"`.

### Features

* **ui:** a component offers three variants, not eight ([6e989e3](https://github.com/heyramzi/vibe-kit/commit/6e989e3d1a35d8f89dcb281ab60bc493196e7782))
* **ui:** six motion-primitives ports, written as CSS ([b0061a9](https://github.com/heyramzi/vibe-kit/commit/b0061a9340d4acfc95c3289b1805b54f41c508c7))
* **ui:** the shadcn Message and Bubble replace the in-house chat set ([3682da6](https://github.com/heyramzi/vibe-kit/commit/3682da6ecbdbf6a2ccfcbb4bedfd63dca2133c85))


### Bug Fixes

* **descript:** layout cards prints where a card stands, not where its paragraph starts ([97b85fd](https://github.com/heyramzi/vibe-kit/commit/97b85fdf3a50e5d919acedf5cf82799cc53bbcd5))
* **ui:** a static-colour beam keeps its brightness and saturation ([f85b5e6](https://github.com/heyramzi/vibe-kit/commit/f85b5e63847330f8b42a4c1cdaf4de2f6e58f9f0))


## [1.35.1](https://github.com/heyramzi/vibe-kit/compare/ui-v1.35.0...ui-v1.35.1) (2026-09-06)

_Released as 1.0.1 before the 19 Oct 2026 renumbering._


### Bug Fixes

* **ui:** a static-colour beam keeps its brightness and saturation ([f85b5e6](https://github.com/heyramzi/vibe-kit/commit/f85b5e63847330f8b42a4c1cdaf4de2f6e58f9f0))


## [1.35.0](https://github.com/heyramzi/vibe-kit/compare/ui-v1.34.0...ui-v1.35.0) (2026-09-05)

_Released as 1.0.0 before the 19 Oct 2026 renumbering._


### ⚠ BREAKING CHANGES

* **ui:** Button and InputGroup.Button no longer take `size="icon"`, `size="icon-sm"`, `size="icon-lg"`, `size="icon-xs"` or `size="cta"`; use the nearest height with the new `icon` prop (`size="sm" icon`). Button drops the `gradient`, `secondary` and `link` variants, and Sheet.Content drops `side="top"`.

### Features

* **ui:** a component offers three variants, not eight ([6e989e3](https://github.com/heyramzi/vibe-kit/commit/6e989e3d1a35d8f89dcb281ab60bc493196e7782))
* **ui:** six motion-primitives ports, written as CSS ([b0061a9](https://github.com/heyramzi/vibe-kit/commit/b0061a9340d4acfc95c3289b1805b54f41c508c7))


### Bug Fixes

* **descript:** layout cards prints where a card stands, not where its paragraph starts ([97b85fd](https://github.com/heyramzi/vibe-kit/commit/97b85fdf3a50e5d919acedf5cf82799cc53bbcd5))


## [1.34.0](https://github.com/heyramzi/vibe-kit/compare/ui-v1.33.0...ui-v1.34.0) (2026-08-30)

_Released as 0.42.0 before the 19 Oct 2026 renumbering._


### Features

* **ui:** the chart a single figure gets ([91192ea](https://github.com/heyramzi/vibe-kit/commit/91192ea4ed7f9d386e417f067ceba00dcf1eff6b))


## [1.33.0](https://github.com/heyramzi/vibe-kit/compare/ui-v1.32.1...ui-v1.33.0) (2026-08-28)

_Released as 0.41.0 before the 19 Oct 2026 renumbering._


### Features

* **ui:** the AI kit is one item per row, and ten more of them ([d1c6628](https://github.com/heyramzi/vibe-kit/commit/d1c66287e953ec9a36ec606316c87dc5d0389d6c))


## [1.32.1](https://github.com/heyramzi/vibe-kit/compare/ui-v1.32.0...ui-v1.32.1) (2026-08-27)

_Released as 0.40.1 before the 19 Oct 2026 renumbering._


### Bug Fixes

* **ui:** the showcase rail drops its rule, and search results number from one ([6f48f1f](https://github.com/heyramzi/vibe-kit/commit/6f48f1f9b9bc86316a865f17e2551fcfd5a24636))


## [1.32.0](https://github.com/heyramzi/vibe-kit/compare/ui-v1.31.0...ui-v1.32.0) (2026-08-26)

_Released as 0.40.0 before the 19 Oct 2026 renumbering._


### Features

* **ui:** the AI showcase is one grid, and coloured text clears AA ([3d47638](https://github.com/heyramzi/vibe-kit/commit/3d476388f1b5f396445aedeb3675e4539da5e608))


## [1.31.0](https://github.com/heyramzi/vibe-kit/compare/ui-v1.30.0...ui-v1.31.0) (2026-08-26)

_Released as 0.39.0 before the 19 Oct 2026 renumbering._


### Features

* **ui:** the craft layer ships in the package, and the showcase gets its shell ([31d1036](https://github.com/heyramzi/vibe-kit/commit/31d1036ca301953ca3ac2e9a2efcf7cc4cf357c8))


## [1.30.0](https://github.com/heyramzi/vibe-kit/compare/ui-v1.29.2...ui-v1.30.0) (2026-08-25)

_Released as 0.38.0 before the 19 Oct 2026 renumbering._


### Features

* **skool:** the rules endpoints, and the cover design language ([ab7019b](https://github.com/heyramzi/vibe-kit/commit/ab7019b1046f30f1148bfa190e6bf9c060299aae))


### Bug Fixes

* **ui:** deep-import phosphor icons instead of the barrel ([882f19b](https://github.com/heyramzi/vibe-kit/commit/882f19be2a89373a979ca9355a4449d381f92b37))
* **ui:** the shader field frames itself with a long lens, and the skill learns the fifth artifact ([e2a8a6e](https://github.com/heyramzi/vibe-kit/commit/e2a8a6e1cb1a47db643d6ee01a5811c24093b305))


## [1.29.2](https://github.com/heyramzi/vibe-kit/compare/ui-v1.29.1...ui-v1.29.2) (2026-08-19)

_Released as 0.37.2 before the 19 Oct 2026 renumbering._


### Bug Fixes

* **ui:** shadcn/chart points at the maintained primitives instead of rotting ([#113](https://github.com/heyramzi/vibe-kit/issues/113)) ([6f0eba5](https://github.com/heyramzi/vibe-kit/commit/6f0eba54b1e8269709f835a523eb71ae2e261174))


## [1.29.1](https://github.com/heyramzi/vibe-kit/compare/ui-v1.29.0...ui-v1.29.1) (2026-08-19)

_Released as 0.37.1 before the 19 Oct 2026 renumbering._


### Bug Fixes

* **ui:** form fields bind again, because the snippet gave a value where a store was expected ([e3b5e49](https://github.com/heyramzi/vibe-kit/commit/e3b5e49ced2823827dd1c2d719cab24d215cb858))


## [1.29.0](https://github.com/heyramzi/vibe-kit/compare/ui-v1.28.0...ui-v1.29.0) (2026-08-19)

_Released as 0.37.0 before the 19 Oct 2026 renumbering._


### Features

* **ui:** area fills dissolve at the plot edges instead of stopping flat ([#110](https://github.com/heyramzi/vibe-kit/issues/110)) ([0bab0c1](https://github.com/heyramzi/vibe-kit/commit/0bab0c13f330ef43ed7eb232401539c1989ff9f2))


## [1.28.0](https://github.com/heyramzi/vibe-kit/compare/ui-v1.27.3...ui-v1.28.0) (2026-08-17)

_Released as 0.36.0 before the 19 Oct 2026 renumbering._


### Features

* **ui:** export the ports board and the showcase components ([7e9f219](https://github.com/heyramzi/vibe-kit/commit/7e9f219be131c86f0ddc8e9ea43e3065907c559a))
* **ui:** recover the animation, effects, AI and chart showcase ([369287b](https://github.com/heyramzi/vibe-kit/commit/369287be1f903534697923be391f0dbac10611dd))


## [1.27.3](https://github.com/heyramzi/vibe-kit/compare/ui-v1.27.2...ui-v1.27.3) (2026-08-16)

_Released as 0.35.3 before the 19 Oct 2026 renumbering._


### Bug Fixes

* **ui:** a lost WebGL context drops the field instead of painting it black ([b606568](https://github.com/heyramzi/vibe-kit/commit/b606568f8d3dbde2f615d4583776118793991767))


## [1.27.2](https://github.com/heyramzi/vibe-kit/compare/ui-v1.27.1...ui-v1.27.2) (2026-08-16)

_Released as 0.35.2 before the 19 Oct 2026 renumbering._


### Bug Fixes

* **ui:** the shader gradient stops drawing hard lines across itself ([36c0c08](https://github.com/heyramzi/vibe-kit/commit/36c0c0870c89592ce18a84b827582722682b468f))


## [1.27.1](https://github.com/heyramzi/vibe-kit/compare/ui-v1.27.0...ui-v1.27.1) (2026-08-16)

_Released as 0.35.1 before the 19 Oct 2026 renumbering._


### Bug Fixes

* **ui:** the shader gradient covers a wide frame ([38fe85c](https://github.com/heyramzi/vibe-kit/commit/38fe85c6f7a68e340c1cf4472aa5ce3146fac237))


## [1.27.0](https://github.com/heyramzi/vibe-kit/compare/ui-v1.26.0...ui-v1.27.0) (2026-08-16)

_Released as 0.35.0 before the 19 Oct 2026 renumbering._


### Features

* **ui:** a shader gradient that carries no three.js ([b2bee9e](https://github.com/heyramzi/vibe-kit/commit/b2bee9e18f9c23bf7d0f98090818282ac10c6762))


## [1.26.0](https://github.com/heyramzi/vibe-kit/compare/ui-v1.25.0...ui-v1.26.0) (2026-08-10)

_Released as 0.34.0 before the 19 Oct 2026 renumbering._


### Features

* **ui:** note.text and record.circle, the two symbols the Notes panes wear ([#95](https://github.com/heyramzi/vibe-kit/issues/95)) ([636b150](https://github.com/heyramzi/vibe-kit/commit/636b150dede632d3c2a68bd58697d0ab57437329))


## [1.25.0](https://github.com/heyramzi/vibe-kit/compare/ui-v1.24.0...ui-v1.25.0) (2026-08-10)

_Released as 0.33.0 before the 19 Oct 2026 renumbering._


### Features

* **ui:** macwindow and character.bubble.fill, read off the Mac ([a107de9](https://github.com/heyramzi/vibe-kit/commit/a107de923f6a1ffe7d8f684e24fe91e33d45b070))


## [1.24.0](https://github.com/heyramzi/vibe-kit/compare/ui-v1.23.3...ui-v1.24.0) (2026-08-10)

_Released as 0.32.0 before the 19 Oct 2026 renumbering._


### Features

* **ui:** SF-named icons, drawn here rather than exported ([808f1b7](https://github.com/heyramzi/vibe-kit/commit/808f1b7fb3f538d4e0d43fc7537a04658b0b6613))
* **ui:** the icons are Apple's own, and the note says why that changed ([73ced3e](https://github.com/heyramzi/vibe-kit/commit/73ced3e0941db91010161a6ffa08cbf76bcc46eb))
* **ui:** the symbol table is importable on its own ([e2e7a67](https://github.com/heyramzi/vibe-kit/commit/e2e7a675ee0414a76f88f391d86d6411d3d2762d))


## [1.23.3](https://github.com/heyramzi/vibe-kit/compare/ui-v1.23.2...ui-v1.23.3) (2026-06-17)

_Released as 0.31.3 before the 19 Oct 2026 renumbering._


### Bug Fixes

* **ui:** ship chat/ai/effects styles as plain CSS instead of &lt;style&gt; blocks ([#67](https://github.com/heyramzi/vibe-kit/issues/67)) ([1261471](https://github.com/heyramzi/vibe-kit/commit/126147103cc21654d8b7008729ad5da61faf3638))


## [1.23.2](https://github.com/heyramzi/vibe-kit/compare/ui-v1.23.1...ui-v1.23.2) (2026-06-17)

_Released as 0.31.2 before the 19 Oct 2026 renumbering._


### Bug Fixes

* **ui:** ship chart styles as plain CSS instead of &lt;style&gt; blocks ([#64](https://github.com/heyramzi/vibe-kit/issues/64)) ([237a155](https://github.com/heyramzi/vibe-kit/commit/237a155a64b8278c0ac677f4bf6cd301327900e7))


## [1.23.1](https://github.com/heyramzi/vibe-kit/compare/ui-v1.23.0...ui-v1.23.1) (2026-06-17)

_Released as 0.31.1 before the 19 Oct 2026 renumbering._


### Bug Fixes

* **ui:** show period in chart tooltips + fix hover tracking ([a73d560](https://github.com/heyramzi/vibe-kit/commit/a73d56007d3f0d4f12f359e06e92c3c37fab1cc1))


## [1.23.0](https://github.com/heyramzi/vibe-kit/compare/ui-v1.22.1...ui-v1.23.0) (2026-06-16)

_Released as 0.31.0 before the 19 Oct 2026 renumbering._


### Features

* **packages:** add descriptions to ai, auth, marketing, ui, utils manifests ([2e6630b](https://github.com/heyramzi/vibe-kit/commit/2e6630be49a6b97ec505e1bf6b8f011a4eaf5627))
* **ui:** add @heyramzi/ui/chat human-chat module, slim ai/ to AI-only ([ac0f4ce](https://github.com/heyramzi/vibe-kit/commit/ac0f4ce5ecd260c0c70f0f70ac16f71870c3de55))
* **ui:** add ai subpath with chat primitives ([9683760](https://github.com/heyramzi/vibe-kit/commit/96837605e10590a1a416aa7c55429b5cd7b9a2b3))
* **ui:** add AnimatedBeam, Spotlight, Marquee, ImageReveal effects ([97fbb4e](https://github.com/heyramzi/vibe-kit/commit/97fbb4e170a58f0e3796a2e3ac2a258e1b809213))
* **ui:** add charts subpath with layerchart wrappers ([f90de43](https://github.com/heyramzi/vibe-kit/commit/f90de43f8fb6271847fcc13d6d03a8c267fd2c24))
* **ui:** add gauge, ring, legend charts and theme the tooltip ([d3d9135](https://github.com/heyramzi/vibe-kit/commit/d3d91350f0afd1c7aaa2a4acdf148808f2eb7ddc))
* **ui:** add height="fill" to BarChart ([5b0a349](https://github.com/heyramzi/vibe-kit/commit/5b0a3491cbc7f60c62a64350ec753ee0fff1f473))
* **ui:** add shadcn-svelte primitives under @heyramzi/ui/shadcn/* ([4ea5ad0](https://github.com/heyramzi/vibe-kit/commit/4ea5ad0635dd12aa1714b6a59108d09c7e24de43))
* **ui:** add StatCard charts block, standalone Legend demo, shared chart tokens ([39ca7d0](https://github.com/heyramzi/vibe-kit/commit/39ca7d074b638565e538b40524b044b6dd9fe3d5))
* **ui:** add StatCard gauge variant (figure left, gauge right) (0.29.0) ([289cd09](https://github.com/heyramzi/vibe-kit/commit/289cd0965bcbec0483cd5d6b87c0ae3b0b60b624))
* **ui:** add ThemeToggle with view-transition reveal ([b212e40](https://github.com/heyramzi/vibe-kit/commit/b212e40e4e47f09b8b12d5d0cd507f24d926c7a5))
* **ui:** BorderBeam bloom + offscreen-pause props, reduced-motion respect ([de4de48](https://github.com/heyramzi/vibe-kit/commit/de4de4819e9bc81b8fcf058dd921068ede8ee834))
* **ui:** commit forms primitives + bump to 0.7.0 ([bfde6e8](https://github.com/heyramzi/vibe-kit/commit/bfde6e8b8d6a016970ab6efe72d16af88276074e))
* **ui:** make chat the single source for conversation container + dots + avatar ([23bbb04](https://github.com/heyramzi/vibe-kit/commit/23bbb049a63ab8978e5a4b329734814c3445b729))
* **ui:** rewrite charts with primitive composition + add transitions.dev animations ([959f2f6](https://github.com/heyramzi/vibe-kit/commit/959f2f6906a551d096d64bd5e728ae56fa831f51))
* **ui:** sheet animation, dropdown delayed-open, dialog/alert refinements ([b0bc699](https://github.com/heyramzi/vibe-kit/commit/b0bc69918ded03d44040c8ec8254a756a2f011d9))
* **ui:** thread BorderBeam colors prop through gradient helpers (0.14.0) ([7235d34](https://github.com/heyramzi/vibe-kit/commit/7235d34225cc619ba3dee025281aa63e87640f1d))
* **ui:** unify chart headers on Figure, centralize layerchart chrome (0.28.0) ([2a84b4b](https://github.com/heyramzi/vibe-kit/commit/2a84b4b3c9bf4db01ad7df1d293b9e94b6927f33))


### Bug Fixes

* **ci:** make release-please changelog-path package-relative ([af35ed4](https://github.com/heyramzi/vibe-kit/commit/af35ed48c39349ec1581073be236c24d675e94d4))
* **ui:** add style condition to ./animations export for rolldown CSS resolution ([b759478](https://github.com/heyramzi/vibe-kit/commit/b75947847bdf07c3c87b7298cdabc6aabe3d3097))
* **ui:** align icon-swap demo markup with package CSS contract; pick up bar/area chart polish ([edefa61](https://github.com/heyramzi/vibe-kit/commit/edefa619e7681744868cd40c83eb1d68c2167ba5))
* **ui:** anchor FaceIcon thinking gradient at top and dissolve cone edge ([6ef356d](https://github.com/heyramzi/vibe-kit/commit/6ef356dec207ceb30b06881d78a002d5d9a42766))
* **ui:** blur thinking-state brain overlay so gradient feels softer ([362285f](https://github.com/heyramzi/vibe-kit/commit/362285f4ffc7aaeda98610c87f47960d37fe2f1f))
* **ui:** brand-color stat-card hover dot, snap to cursor, tighten edge fade ([10c8946](https://github.com/heyramzi/vibe-kit/commit/10c8946588e762ac609c32107082db056f209026))
* **ui:** drop isolation+contain from BorderBeam host (0.14.1) ([cb67c2f](https://github.com/heyramzi/vibe-kit/commit/cb67c2fda6f675e30c19d5a5d5cfa55e9a271539))
* **ui:** drop unused colors arg from BorderBeam gradient helpers ([b89318f](https://github.com/heyramzi/vibe-kit/commit/b89318f0606f287602ffb4c9117cd4dd385f2ab7))
* **ui:** exact replica CSS for transitions.dev animations + port their dark/light demo theming ([32a42d8](https://github.com/heyramzi/vibe-kit/commit/32a42d8495c3cdc17d450751a43031eb928fd7f8))
* **ui:** import superForm from /client in use-form helper ([5cd3917](https://github.com/heyramzi/vibe-kit/commit/5cd391774d639c1a7a5df45bf0b27911d07009b1))
* **ui:** import superValidate from /server in form helpers ([8428fcd](https://github.com/heyramzi/vibe-kit/commit/8428fcdf741921cf9ee71a3d5978d579ca71be43))
* **ui:** inline Writable type in use-field-value to avoid import-type parse error in Rolldown optimizer; bump 0.7.1 ([73038a0](https://github.com/heyramzi/vibe-kit/commit/73038a0ef33a765e23f02b4d701893b211e2879d))
* **ui:** Marquee honors --duration/--gap class overrides ([2026671](https://github.com/heyramzi/vibe-kit/commit/20266715e6efd31def320b03acae3acf3788f6d1))
* **ui:** match bklit line stroke fade + smoother curve, fill the gauge on entry ([3cd920a](https://github.com/heyramzi/vibe-kit/commit/3cd920aed3453bd3bff573e32fbc040d7b28aa55))
* **ui:** narrow vaul-svelte peer to &gt;=1.0.0-next.7 only ([c88707b](https://github.com/heyramzi/vibe-kit/commit/c88707b14305dd43afa731a32a7ac3a0c4ae3860))
* **ui:** register BorderBeam [@property](https://github.com/property) values via CSS.registerProperty (0.14.2) ([95212c6](https://github.com/heyramzi/vibe-kit/commit/95212c6c762a51b09200105df80e7a3d1d090b0a))
* **ui:** relax vaul-svelte peer to accept stable 0.3.x or pre-release 1.0+ (0.15.2) ([0f3bd4c](https://github.com/heyramzi/vibe-kit/commit/0f3bd4c6d342557eb55e4b7dc5f501ea5d40341f))
* **ui:** rename Confirmation `state` prop to `kind` ([9e126dc](https://github.com/heyramzi/vibe-kit/commit/9e126dcea7bc5d41838343f59fb9dc427cc6206e))
* **ui:** replace template-expression state mutations with FieldSync component ([975d41e](https://github.com/heyramzi/vibe-kit/commit/975d41e4fe80f48bca355f001c868242fb3004d5))
* **ui:** set form context synchronously, not in $effect ([ba6ccb3](https://github.com/heyramzi/vibe-kit/commit/ba6ccb313b9276216fccd8bfa493d33cdbedaaf3))
* **ui:** untrack fieldCtx writes in form-field snippets ([94cf361](https://github.com/heyramzi/vibe-kit/commit/94cf3614c6f9d2465fd34bc18d9dee6b32dc33ed))
* **ui:** widen vaul-svelte peer to allow 1.0.0-next.7 ([776396d](https://github.com/heyramzi/vibe-kit/commit/776396dbdb1037b1ca406c29886ceee552f59212))
* **ui:** wrap form-field Label inside Control for formsnap v2 compat ([4444d7c](https://github.com/heyramzi/vibe-kit/commit/4444d7cdf7dfb7069f54632a68b491a65187249a))
* **workspace:** use workspace: protocol for cross-package peer deps ([cba21a1](https://github.com/heyramzi/vibe-kit/commit/cba21a1673444b3c0f7e3bf8d9cfebe6c0a11564))


## 1.21.0 (2026-06-14)

_Released as 0.29.0 before the 19 Oct 2026 renumbering._


### Features

* **ui:** add a gauge variant to StatCard (figure on the left, radial gauge on the right) and make StatCard's data/series props optional so a gauge card needs only a gaugeValue


## 1.20.0 (2026-06-14)

_Released as 0.28.0 before the 19 Oct 2026 renumbering._


### Features

* **ui:** add Figure and TrendPill chart modules; StatCard and the area/bar/line chart headers now compose the shared Figure so there is one KPI metric pattern across the chart system


### Improvements

* **ui:** centralize the layerchart axis, grid, and highlight chrome in charts.css so it is defined once across every chart instead of duplicated per component


## 1.19.0 (2026-06-14)

_Released as 0.27.0 before the 19 Oct 2026 renumbering._


### Features

* **ui:** add StatCard to charts: bklit-style KPI block with line, area, and bar variants, edge-to-edge chart, trend pill, count-up value, and a figureOnly bare-figure mode
* **ui:** add a standalone Legend demo and shared chart design tokens (label, grid, motion, easing, elevation) in charts.css as one source of truth


### Bug Fixes

* **ui:** animate the Legend progress bar with transform scaleX instead of width to remove layout thrash
* **ui:** StatCard line variant now fades the stroke to transparent at both ends (bklit-style gradient stroke) and uses curveBasis for a smoother line
* **ui:** gauge entry animation fills the arc by fading notches in order instead of popping each one in from the centre


## 1.18.0 (2026-06-13)

_Released as 0.26.0 before the 19 Oct 2026 renumbering._


### Features

* **ui:** make chat the single source for the conversation container, typing dots, and avatar ([23bbb04](https://github.com/heyramzi/vibe-kit/commit/23bbb049))


## 1.17.0 (2026-06-12)

_Released as 0.25.0 before the 19 Oct 2026 renumbering._


### Features

* **ui:** add the @heyramzi/ui/chat human-chat module and slim ai/ to AI-only ([ac0f4ce](https://github.com/heyramzi/vibe-kit/commit/ac0f4ce5))


## [1.16.0](https://github.com/heyramzi/vibe-kit/compare/ui-v1.15.0...ui-v1.16.0) (2026-06-12)

_Released as 0.24.0 before the 19 Oct 2026 renumbering._


### Features

* **ui:** add gauge, ring, and legend charts and theme the layerchart tooltip ([d3d9135](https://github.com/heyramzi/vibe-kit/commit/d3d91350))
* **ui:** add AnimatedBeam, Spotlight, Marquee, and ImageReveal effects ([97fbb4e](https://github.com/heyramzi/vibe-kit/commit/97fbb4e1))
* **ui:** add package descriptions to the workspace manifests ([2e6630b](https://github.com/heyramzi/vibe-kit/commit/2e6630be))


### Bug Fixes

* **ui:** Marquee honors --duration/--gap class overrides ([2026671](https://github.com/heyramzi/vibe-kit/commit/20266715))


## [1.15.0](https://github.com/heyramzi/vibe-kit/compare/ui-v1.14.6...ui-v1.15.0) (2026-06-01)

_Released as 0.23.0 before the 19 Oct 2026 renumbering._


### Features

* **ui:** add ai subpath with chat primitives ([9683760](https://github.com/heyramzi/vibe-kit/commit/96837605e10590a1a416aa7c55429b5cd7b9a2b3))
* **ui:** add charts subpath with layerchart wrappers ([f90de43](https://github.com/heyramzi/vibe-kit/commit/f90de43f8fb6271847fcc13d6d03a8c267fd2c24))
* **ui:** add shadcn-svelte primitives under @heyramzi/ui/shadcn/* ([4ea5ad0](https://github.com/heyramzi/vibe-kit/commit/4ea5ad0635dd12aa1714b6a59108d09c7e24de43))
* **ui:** add ThemeToggle with view-transition reveal ([b212e40](https://github.com/heyramzi/vibe-kit/commit/b212e40e4e47f09b8b12d5d0cd507f24d926c7a5))
* **ui:** BorderBeam bloom + offscreen-pause props, reduced-motion respect ([de4de48](https://github.com/heyramzi/vibe-kit/commit/de4de4819e9bc81b8fcf058dd921068ede8ee834))
* **ui:** commit forms primitives + bump to 0.7.0 ([bfde6e8](https://github.com/heyramzi/vibe-kit/commit/bfde6e8b8d6a016970ab6efe72d16af88276074e))
* **ui:** rewrite charts with primitive composition + add transitions.dev animations ([959f2f6](https://github.com/heyramzi/vibe-kit/commit/959f2f6906a551d096d64bd5e728ae56fa831f51))
* **ui:** sheet animation, dropdown delayed-open, dialog/alert refinements ([b0bc699](https://github.com/heyramzi/vibe-kit/commit/b0bc69918ded03d44040c8ec8254a756a2f011d9))
* **ui:** thread BorderBeam colors prop through gradient helpers (0.14.0) ([7235d34](https://github.com/heyramzi/vibe-kit/commit/7235d34225cc619ba3dee025281aa63e87640f1d))


### Bug Fixes

* **ui:** add style condition to ./animations export for rolldown CSS resolution ([b759478](https://github.com/heyramzi/vibe-kit/commit/b75947847bdf07c3c87b7298cdabc6aabe3d3097))
* **ui:** align icon-swap demo markup with package CSS contract; pick up bar/area chart polish ([edefa61](https://github.com/heyramzi/vibe-kit/commit/edefa619e7681744868cd40c83eb1d68c2167ba5))
* **ui:** anchor FaceIcon thinking gradient at top and dissolve cone edge ([6ef356d](https://github.com/heyramzi/vibe-kit/commit/6ef356dec207ceb30b06881d78a002d5d9a42766))
* **ui:** blur thinking-state brain overlay so gradient feels softer ([362285f](https://github.com/heyramzi/vibe-kit/commit/362285f4ffc7aaeda98610c87f47960d37fe2f1f))
* **ui:** drop isolation+contain from BorderBeam host (0.14.1) ([cb67c2f](https://github.com/heyramzi/vibe-kit/commit/cb67c2fda6f675e30c19d5a5d5cfa55e9a271539))
* **ui:** drop unused colors arg from BorderBeam gradient helpers ([b89318f](https://github.com/heyramzi/vibe-kit/commit/b89318f0606f287602ffb4c9117cd4dd385f2ab7))
* **ui:** exact replica CSS for transitions.dev animations + port their dark/light demo theming ([32a42d8](https://github.com/heyramzi/vibe-kit/commit/32a42d8495c3cdc17d450751a43031eb928fd7f8))
* **ui:** import superForm from /client in use-form helper ([5cd3917](https://github.com/heyramzi/vibe-kit/commit/5cd391774d639c1a7a5df45bf0b27911d07009b1))
* **ui:** import superValidate from /server in form helpers ([8428fcd](https://github.com/heyramzi/vibe-kit/commit/8428fcdf741921cf9ee71a3d5978d579ca71be43))
* **ui:** inline Writable type in use-field-value to avoid import-type parse error in Rolldown optimizer; bump 0.7.1 ([73038a0](https://github.com/heyramzi/vibe-kit/commit/73038a0ef33a765e23f02b4d701893b211e2879d))
* **ui:** narrow vaul-svelte peer to &gt;=1.0.0-next.7 only ([c88707b](https://github.com/heyramzi/vibe-kit/commit/c88707b14305dd43afa731a32a7ac3a0c4ae3860))
* **ui:** register BorderBeam [@property](https://github.com/property) values via CSS.registerProperty (0.14.2) ([95212c6](https://github.com/heyramzi/vibe-kit/commit/95212c6c762a51b09200105df80e7a3d1d090b0a))
* **ui:** relax vaul-svelte peer to accept stable 0.3.x or pre-release 1.0+ (0.15.2) ([0f3bd4c](https://github.com/heyramzi/vibe-kit/commit/0f3bd4c6d342557eb55e4b7dc5f501ea5d40341f))
* **ui:** rename Confirmation `state` prop to `kind` ([9e126dc](https://github.com/heyramzi/vibe-kit/commit/9e126dcea7bc5d41838343f59fb9dc427cc6206e))
* **ui:** replace template-expression state mutations with FieldSync component ([975d41e](https://github.com/heyramzi/vibe-kit/commit/975d41e4fe80f48bca355f001c868242fb3004d5))
* **ui:** set form context synchronously, not in $effect ([ba6ccb3](https://github.com/heyramzi/vibe-kit/commit/ba6ccb313b9276216fccd8bfa493d33cdbedaaf3))
* **ui:** untrack fieldCtx writes in form-field snippets ([94cf361](https://github.com/heyramzi/vibe-kit/commit/94cf3614c6f9d2465fd34bc18d9dee6b32dc33ed))
* **ui:** widen vaul-svelte peer to allow 1.0.0-next.7 ([776396d](https://github.com/heyramzi/vibe-kit/commit/776396dbdb1037b1ca406c29886ceee552f59212))
* **ui:** wrap form-field Label inside Control for formsnap v2 compat ([4444d7c](https://github.com/heyramzi/vibe-kit/commit/4444d7cdf7dfb7069f54632a68b491a65187249a))
* **workspace:** use workspace: protocol for cross-package peer deps ([cba21a1](https://github.com/heyramzi/vibe-kit/commit/cba21a1673444b3c0f7e3bf8d9cfebe6c0a11564))


## [1.8.1](https://github.com/heyramzi/vibe-kit/compare/ui-v1.8.0...ui-v1.8.1) (2026-05-09)

_Released as 0.15.1 before the 19 Oct 2026 renumbering._


### Bug Fixes

* **ui:** register BorderBeam [@property](https://github.com/property) values via CSS.registerProperty (0.14.2) ([95212c6](https://github.com/heyramzi/vibe-kit/commit/95212c6c762a51b09200105df80e7a3d1d090b0a))


## [1.8.0](https://github.com/heyramzi/vibe-kit/compare/ui-v1.6.2...ui-v1.8.0) (2026-05-09)

_Released as 0.15.0 before the 19 Oct 2026 renumbering._


### Features

* **ui:** add charts subpath with layerchart wrappers ([f90de43](https://github.com/heyramzi/vibe-kit/commit/f90de43f8fb6271847fcc13d6d03a8c267fd2c24))
* **ui:** add shadcn-svelte primitives under @heyramzi/ui/shadcn/* ([4ea5ad0](https://github.com/heyramzi/vibe-kit/commit/4ea5ad0635dd12aa1714b6a59108d09c7e24de43))
* **ui:** BorderBeam bloom + offscreen-pause props, reduced-motion respect ([de4de48](https://github.com/heyramzi/vibe-kit/commit/de4de4819e9bc81b8fcf058dd921068ede8ee834))
* **ui:** commit forms primitives + bump to 0.7.0 ([bfde6e8](https://github.com/heyramzi/vibe-kit/commit/bfde6e8b8d6a016970ab6efe72d16af88276074e))
* **ui:** rewrite charts with primitive composition + add transitions.dev animations ([959f2f6](https://github.com/heyramzi/vibe-kit/commit/959f2f6906a551d096d64bd5e728ae56fa831f51))
* **ui:** sheet animation, dropdown delayed-open, dialog/alert refinements ([b0bc699](https://github.com/heyramzi/vibe-kit/commit/b0bc69918ded03d44040c8ec8254a756a2f011d9))
* **ui:** thread BorderBeam colors prop through gradient helpers (0.14.0) ([7235d34](https://github.com/heyramzi/vibe-kit/commit/7235d34225cc619ba3dee025281aa63e87640f1d))


### Bug Fixes

* **ui:** add style condition to ./animations export for rolldown CSS resolution ([b759478](https://github.com/heyramzi/vibe-kit/commit/b75947847bdf07c3c87b7298cdabc6aabe3d3097))
* **ui:** align icon-swap demo markup with package CSS contract; pick up bar/area chart polish ([edefa61](https://github.com/heyramzi/vibe-kit/commit/edefa619e7681744868cd40c83eb1d68c2167ba5))
* **ui:** drop isolation+contain from BorderBeam host (0.14.1) ([cb67c2f](https://github.com/heyramzi/vibe-kit/commit/cb67c2fda6f675e30c19d5a5d5cfa55e9a271539))
* **ui:** drop unused colors arg from BorderBeam gradient helpers ([b89318f](https://github.com/heyramzi/vibe-kit/commit/b89318f0606f287602ffb4c9117cd4dd385f2ab7))
* **ui:** exact replica CSS for transitions.dev animations + port their dark/light demo theming ([32a42d8](https://github.com/heyramzi/vibe-kit/commit/32a42d8495c3cdc17d450751a43031eb928fd7f8))
* **ui:** import superForm from /client in use-form helper ([5cd3917](https://github.com/heyramzi/vibe-kit/commit/5cd391774d639c1a7a5df45bf0b27911d07009b1))
* **ui:** import superValidate from /server in form helpers ([8428fcd](https://github.com/heyramzi/vibe-kit/commit/8428fcdf741921cf9ee71a3d5978d579ca71be43))
* **ui:** inline Writable type in use-field-value to avoid import-type parse error in Rolldown optimizer; bump 0.7.1 ([73038a0](https://github.com/heyramzi/vibe-kit/commit/73038a0ef33a765e23f02b4d701893b211e2879d))
* **ui:** set form context synchronously, not in $effect ([ba6ccb3](https://github.com/heyramzi/vibe-kit/commit/ba6ccb313b9276216fccd8bfa493d33cdbedaaf3))
* **ui:** widen vaul-svelte peer to allow 1.0.0-next.7 ([776396d](https://github.com/heyramzi/vibe-kit/commit/776396dbdb1037b1ca406c29886ceee552f59212))
* **workspace:** use workspace: protocol for cross-package peer deps ([cba21a1](https://github.com/heyramzi/vibe-kit/commit/cba21a1673444b3c0f7e3bf8d9cfebe6c0a11564))


## [1.6.2](https://github.com/heyramzi/vibe-kit/compare/ui-v1.6.1...ui-v1.6.2) (2026-05-09)

_Released as 0.13.2 before the 19 Oct 2026 renumbering._


### Bug Fixes

* **ui:** drop unused colors arg from BorderBeam gradient helpers ([b89318f](https://github.com/heyramzi/vibe-kit/commit/b89318f0606f287602ffb4c9117cd4dd385f2ab7))


## [1.6.1](https://github.com/heyramzi/vibe-kit/compare/ui-v1.6.0...ui-v1.6.1) (2026-05-09)

_Released as 0.13.1 before the 19 Oct 2026 renumbering._


### Bug Fixes

* **ui:** widen vaul-svelte peer to allow 1.0.0-next.7 ([776396d](https://github.com/heyramzi/vibe-kit/commit/776396dbdb1037b1ca406c29886ceee552f59212))


## [1.6.0](https://github.com/heyramzi/vibe-kit/compare/ui-v1.1.0...ui-v1.6.0) (2026-05-08)

_Released as 0.13.0 before the 19 Oct 2026 renumbering._


### Features

* **ui:** add charts subpath with layerchart wrappers ([f90de43](https://github.com/heyramzi/vibe-kit/commit/f90de43f8fb6271847fcc13d6d03a8c267fd2c24))
* **ui:** add shadcn-svelte primitives under @heyramzi/ui/shadcn/* ([4ea5ad0](https://github.com/heyramzi/vibe-kit/commit/4ea5ad0635dd12aa1714b6a59108d09c7e24de43))
* **ui:** BorderBeam bloom + offscreen-pause props, reduced-motion respect ([de4de48](https://github.com/heyramzi/vibe-kit/commit/de4de4819e9bc81b8fcf058dd921068ede8ee834))
* **ui:** commit forms primitives + bump to 0.7.0 ([bfde6e8](https://github.com/heyramzi/vibe-kit/commit/bfde6e8b8d6a016970ab6efe72d16af88276074e))
* **ui:** rewrite charts with primitive composition + add transitions.dev animations ([959f2f6](https://github.com/heyramzi/vibe-kit/commit/959f2f6906a551d096d64bd5e728ae56fa831f51))
* **ui:** sheet animation, dropdown delayed-open, dialog/alert refinements ([b0bc699](https://github.com/heyramzi/vibe-kit/commit/b0bc69918ded03d44040c8ec8254a756a2f011d9))


### Bug Fixes

* **ui:** add style condition to ./animations export for rolldown CSS resolution ([b759478](https://github.com/heyramzi/vibe-kit/commit/b75947847bdf07c3c87b7298cdabc6aabe3d3097))
* **ui:** align icon-swap demo markup with package CSS contract; pick up bar/area chart polish ([edefa61](https://github.com/heyramzi/vibe-kit/commit/edefa619e7681744868cd40c83eb1d68c2167ba5))
* **ui:** exact replica CSS for transitions.dev animations + port their dark/light demo theming ([32a42d8](https://github.com/heyramzi/vibe-kit/commit/32a42d8495c3cdc17d450751a43031eb928fd7f8))
* **ui:** import superForm from /client in use-form helper ([5cd3917](https://github.com/heyramzi/vibe-kit/commit/5cd391774d639c1a7a5df45bf0b27911d07009b1))
* **ui:** import superValidate from /server in form helpers ([8428fcd](https://github.com/heyramzi/vibe-kit/commit/8428fcdf741921cf9ee71a3d5978d579ca71be43))
* **ui:** inline Writable type in use-field-value to avoid import-type parse error in Rolldown optimizer; bump 0.7.1 ([73038a0](https://github.com/heyramzi/vibe-kit/commit/73038a0ef33a765e23f02b4d701893b211e2879d))
* **ui:** set form context synchronously, not in $effect ([ba6ccb3](https://github.com/heyramzi/vibe-kit/commit/ba6ccb313b9276216fccd8bfa493d33cdbedaaf3))
* **workspace:** use workspace: protocol for cross-package peer deps ([cba21a1](https://github.com/heyramzi/vibe-kit/commit/cba21a1673444b3c0f7e3bf8d9cfebe6c0a11564))


## [1.1.0](https://github.com/heyramzi/vibe-kit/releases/tag/ui-v1.1.0) (2026-05-03)

_Released as 0.5.0 before the 19 Oct 2026 renumbering._


### Features

* **ui:** add charts subpath with layerchart wrappers ([f90de43](https://github.com/heyramzi/vibe-kit/commit/f90de43f8fb6271847fcc13d6d03a8c267fd2c24))
* **ui:** add shadcn-svelte primitives under @heyramzi/ui/shadcn/* ([4ea5ad0](https://github.com/heyramzi/vibe-kit/commit/4ea5ad0635dd12aa1714b6a59108d09c7e24de43))


### Bug Fixes

* **ui:** add style condition to ./animations export for rolldown CSS resolution ([b759478](https://github.com/heyramzi/vibe-kit/commit/b75947847bdf07c3c87b7298cdabc6aabe3d3097))
