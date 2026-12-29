<script lang="ts" generics="TData extends Record<string, unknown>">
	// =========================
	// IMPORTS
	// =========================
	import "#src/charts/chart-head.css";
	import Figure from "#src/charts/figure.svelte";
	import type { Snippet } from "svelte";
	import type { ChartLabels } from "#src/charts/labels.js";
	import Legend from "#src/charts/legend.svelte";
	import type { ChartResting } from "#src/charts/line-series.js";

	// =========================
	// TYPES
	// =========================
	type Named = { key: keyof TData & string; label: string; color: string };

	interface Props {
		series: Named[];
		/** The row the figures read: the hovered one, else the last. */
		row: TData | null;
		/** Whether `row` is hovered, which puts the resting headline away. */
		hovered: boolean;
		resting?: ChartResting<keyof TData & string>;
		/** The row's x value, under the figures. */
		eyebrow: string;
		format: (v: number) => string;
		words: ChartLabels;
		/** Names every figure of a row, when its points are averages. */
		rowLabel?: string | null;
		/** Says "No data" for a row with no value at all, in place of a dash per series. */
		spellsEmpty?: boolean;
		showFigure: boolean;
		showLegend: boolean;
		/** Drawn beside a series' name in the legend. */
		legendIcon?: Snippet<[Named]>;
		/** The legend row under the pointer. */
		pointedAt: number | null;
	}

	// =========================
	// PROPS
	// =========================
	let {
		series,
		row,
		hovered,
		resting,
		eyebrow,
		format,
		words,
		rowLabel,
		spellsEmpty = false,
		showFigure,
		showLegend,
		legendIcon,
		pointedAt = $bindable(),
	}: Props = $props();
</script>

<!-- =========================== -->
<!-- CHART HEAD -->
<!-- =========================== -->
{#if showFigure}
	{#if resting?.values && !hovered}
		<Figure
			series={series
				.filter((s) => resting.values?.[s.key] != null)
				.map((s) => ({ value: Number(resting.values?.[s.key]), label: s.label, color: s.color }))}
			eyebrow={resting.label}
			{format}
			size="md"
		/>
	{:else if resting && resting.value != null && !hovered && series[0]}
		<Figure
			series={[{ value: resting.value, label: series[0].label, color: series[0].color }]}
			eyebrow={resting.label}
			{format}
			size="md"
		/>
	{:else if spellsEmpty && row && series.every((s) => row[s.key] == null)}
		<Figure value={words.noData} {eyebrow} size="md" />
	{:else if row}
		<Figure
			series={series.map((s) => ({
				value: row[s.key] == null ? "—" : Number(row[s.key]),
				label: rowLabel ?? s.label,
				color: s.color,
			}))}
			{eyebrow}
			{format}
			size="md"
		/>
	{:else}
		<Figure value="—" eyebrow={words.latest} size="md" />
	{/if}
{/if}
{#if showLegend}
	{#snippet icon(i: number)}
		{@render legendIcon?.(series[i])}
	{/snippet}
	<Legend
		class="hr-chart-head-legend"
		layout="horizontal"
		items={series.map((s) => ({ label: s.label, color: s.color }))}
		icon={legendIcon && icon}
		bind:hoveredIndex={pointedAt}
	/>
{/if}
