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
