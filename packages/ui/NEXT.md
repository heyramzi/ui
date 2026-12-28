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
