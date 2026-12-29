<script lang="ts" generics="TData extends Record<string, unknown>">
	// =========================
	// IMPORTS
	// =========================
	import "#src/charts/chart-tokens.css";
	import "#src/charts/donut-chart.css";
	import { Arc, Chart, Group, Pie, Svg } from "layerchart";
	import { scaleOrdinal } from "d3-scale";
	import { expoInOut } from "svelte/easing";
	import { prefersReducedMotion, Tween } from "svelte/motion";
	import { chartTable } from "#src/charts/chart-a11y.js";
	import ChartPlot from "#src/charts/chart-plot.svelte";
	import { DITHER_CELL, rampDensity } from "#src/charts/dither.js";
	import DitherTile from "#src/charts/dither-tile.svelte";
	import { FILL_TILES, FILL_TINT, type ChartFill } from "#src/charts/fills.js";
	import { shareText } from "#src/charts/share.js";
	import { chartLabels, type ChartLabels } from "#src/charts/labels.js";
	import { REVEAL_MS, tokenMs } from "#src/charts/motion.js";
	import PatternTile from "#src/charts/pattern-tile.svelte";
	import { playOver } from "#src/charts/reveal/enter.js";

	// =========================
	// TYPES
	// =========================
	interface Props {
		data: TData[];
		valueKey: keyof TData & string;
		labelKey: keyof TData & string;
		colorKey?: keyof TData & string;
		height?: number;
		innerRadius?: number;
		outerRadius?: number;
		/** Fills with a dither or a pattern in the series colour, in place of the solid colour. */
		fill?: ChartFill;
		/** `"particles"` gathers particles into the shape as it enters. */
		reveal?: "particles";
		/** The hovered row's index in `data`, bindable so a list beside the chart lights its slice and back. */
		hoveredIndex?: number | null;
		/** Center label shown when nothing is hovered */
		centerLabel?: string;
		/** Translates the words the chart writes itself. */
		labels?: Partial<ChartLabels>;
		/** The chart's accessible name. Defaults to the center label. */
		label?: string;
		/** Column header for the slices in the hidden table. Defaults to labelKey. */
		xLabel?: string;
		/** Format the center value */
		formatValue?: (v: number) => string;
		class?: string;
	}

	// =========================
	// PROPS
	// =========================
	let {
		data,
		valueKey,
		labelKey,
		colorKey,
		height = 240,
		innerRadius = 60,
		outerRadius = 100,
		fill,
		reveal,
		hoveredIndex = $bindable(null),
		centerLabel,
		label,
		xLabel,
		labels,
		formatValue = (v) => v.toLocaleString(),
		class: className,
	}: Props = $props();

	// =========================
	// STATE
	// =========================
	const propsId = $props.id();
	const uid = `hr-donut-${propsId}`;
	// Milliseconds into the entrance; each slice sweeps on its own offset.
	const clock = new Tween(0);
	let root = $state<HTMLDivElement>();
	let swept = $state(false);
	let started = false;

	// =========================
	// FUNCTIONS
	// =========================
	const SLICE_DELAY = 100;
	const SLICE_STEP = 80;
	const HOVER_OFFSET = 6;
	const PAD_ANGLE = 0.02;
	const CORNER = 3;
	/** The share of the hole's width its text may fill, since the hole narrows above and below. */
	const ROOM = 0.86;

	/** Dense at the rim, thin at the hole. The tile's corner is `half` from the centre. */
	function rim(x: number, y: number): number {
		const from = Math.hypot(x - half, y - half) - innerRadius;
		return rampDensity(from / Math.max(1, outerRadius - innerRadius), 0.15, 1);
	}

	function sweep(i: number): number {
		if (swept) return 1;
		const t = (clock.current - SLICE_DELAY - i * SLICE_STEP) / REVEAL_MS;
		return expoInOut(Math.min(1, Math.max(0, t)));
	}

	function step(i: number | null) {
		hoveredIndex = i === null ? null : rows[i];
	}

	function withParticles(host: HTMLElement) {
		return playOver(host, async () => {
			const { donutParticles } = await import("#src/charts/reveal/marks.js");
			return () =>
				donutParticles(host, {
					slices: filtered.map((d, i) => ({ value: Number(d[valueKey]), color: colors[i] })),
					innerRadius,
					outerRadius,
					padAngle: PAD_ANGLE,
					cornerRadius: CORNER,
					elapsed: clock.current,
					duration: REVEAL_MS,
					delayOf: (i) => SLICE_DELAY + i * SLICE_STEP,
				});
		});
	}

	// =========================
	// EFFECTS
	// =========================
	$effect(() => {
		if (started || filtered.length === 0) return;
		started = true;
		const end = SLICE_DELAY + (filtered.length - 1) * SLICE_STEP + REVEAL_MS;
		const still =
			prefersReducedMotion.current || (root && !tokenMs(root, "--chart-motion-reveal", REVEAL_MS));
		const duration = still ? 0 : end;
		clock.set(end, { duration }).then(() => (swept = true));
	});

	// =========================
	// DERIVED
	// =========================
	const words = $derived(chartLabels(labels));
	const half = $derived(Math.ceil(outerRadius / DITHER_CELL) * DITHER_CELL);
	/** Each slice's index in `data`: a zero row draws none, and the next must keep its own colour and place. */
	const rows = $derived(data.flatMap((d, i) => (Number(d[valueKey] ?? 0) > 0 ? [i] : [])));
	const filtered = $derived(rows.map((i) => data[i]));
	const colors = $derived(
		rows.map((i) => (colorKey ? String(data[i][colorKey]) : `var(--chart-series-${(i % 6) + 1})`)),
	);
	const total = $derived(filtered.reduce((sum, d) => sum + Number(d[valueKey] ?? 0), 0));
	const idAccessor = $derived((d: TData) => String(d[labelKey] ?? ""));
	const colorRange = $derived(colorKey ? filtered.map((d) => String(d[colorKey] ?? "")) : []);
	const colorDomain = $derived(filtered.map(idAccessor));
	const center = $derived(centerLabel ?? words.total);
	// An empty center label hides the words on screen. A screen reader still needs them.
	const spoken = $derived(center || words.total);
	const table = $derived(
		chartTable(
			filtered,
			idAccessor,
			[
				{ label: spoken, value: (d) => d[valueKey] },
				{
					label: words.shareOfTotal,
					value: (d) => Number(d[valueKey]) / total,
					format: shareText,
				},
			],
			formatValue,
			{ xLabel: xLabel ?? labelKey, labels: words },
		),
	);
	const hoveredItem = $derived(hoveredIndex === null ? null : (data[hoveredIndex] ?? null));
	// The longest figure sets the size for all of them, so hovering never resizes the text.
	const chars = $derived(
		Math.max(
			...[total, ...filtered.map((d) => Number(d[valueKey]))].map((v) => formatValue(v).length),
		),
	);
</script>

<!-- =========================== -->
<!-- DONUT CHART -->
<!-- =========================== -->
<div
	bind:this={root}
	class="hr-donut-chart {className ?? ''}"
	{@attach reveal === "particles" && withParticles}
>
	<!-- WHY: one slice has nothing to step through, so it isn't a tab stop. -->
	<ChartPlot
		class="hr-donut-plot"
		height="{height}px"
		label="{label ?? spoken}: {formatValue(total)}"
		{table}
		onStep={filtered.length > 1 ? step : undefined}
	>
		{#if filtered.length === 0}
			<div class="empty">
				<p>{words.noData}</p>
			</div>
		{:else}
			<Chart
				data={filtered}
				x={valueKey}
				c={colorKey ? idAccessor : undefined}
				cScale={scaleOrdinal()}
				cDomain={colorDomain}
				cRange={colorRange}
			>
				<Svg aria-hidden="true">
					<Group center>
						{#if fill}
							{#each filtered as d, i (i)}
								{#if fill === "dither"}
									<DitherTile
										id="{uid}-{i}"
										color={colors[i]}
										x={-half}
										y={-half}
										width={half * 2}
										height={half * 2}
										density={rim}
									/>
								{:else}
									<PatternTile
										id="{uid}-{i}"
										tile={FILL_TILES[fill]}
										color={colors[i]}
										tint={FILL_TINT}
									/>
								{/if}
							{/each}
						{/if}
						<Pie {innerRadius} {outerRadius} cornerRadius={CORNER} padAngle={PAD_ANGLE} sort={null}>
							{#snippet children({ arcs })}
								{#each arcs as arc, i (i)}
									{const isHovered = $derived(hoveredIndex === rows[i])}
									{const dimmed = $derived(hoveredItem !== null && !isHovered)}
									{const mid = $derived((arc.startAngle + arc.endAngle) / 2)}
									{const dx = $derived(isHovered ? Math.sin(mid) * HOVER_OFFSET : 0)}
									{const dy = $derived(isHovered ? -Math.cos(mid) * HOVER_OFFSET : 0)}
									<Arc
										startAngle={arc.startAngle}
										endAngle={arc.startAngle + (arc.endAngle - arc.startAngle) * sweep(i)}
										padAngle={arc.padAngle}
										{innerRadius}
										{outerRadius}
										cornerRadius={CORNER}
										fill={fill ? `url(#${uid}-${i})` : colors[i]}
										class="hr-donut-arc"
										data-hovered={isHovered ? "" : undefined}
										style="opacity: {dimmed ? 0.4 : 1}; translate: {dx}px {dy}px"
										onmouseenter={() => step(i)}
										onmouseleave={() => step(null)}
									/>
								{/each}
							{/snippet}
						</Pie>
					</Group>
				</Svg>
			</Chart>
			{#if innerRadius > 0}
				<div
					class="hr-donut-center"
					style:--room="{innerRadius * 2 * ROOM}px"
					style:--chars={chars}
				>
					<span class="hr-donut-center-value">
						{formatValue(hoveredItem ? Number(hoveredItem[valueKey] ?? 0) : total)}
					</span>
					<span class="hr-donut-center-label">
						{hoveredItem ? idAccessor(hoveredItem) : center}
					</span>
				</div>
			{/if}
		{/if}
	</ChartPlot>
</div>
