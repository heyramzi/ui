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
