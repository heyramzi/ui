<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import "#src/charts/chart-tokens.css";
	import "#src/charts/ring-chart.css";
	import type { Snippet } from "svelte";
	import { cn } from "#src/lib/utils.js";
	import AnimatedValue from "#src/charts/animated-value.svelte";
	import { chartTable } from "#src/charts/chart-a11y.js";
	import ChartPlot from "#src/charts/chart-plot.svelte";
	import { arcProgress, rampDensity } from "#src/charts/dither.js";
	import DitherTile from "#src/charts/dither-tile.svelte";
	import { FILL_TILES, FILL_TINT, type ChartFill } from "#src/charts/fills.js";
	import { shareText } from "#src/charts/funnel.js";
	import { chartLabels, type ChartLabels } from "#src/charts/labels.js";
	import PatternTile from "#src/charts/pattern-tile.svelte";
	import { playOver } from "#src/charts/reveal/enter.js";

	// =========================
	// TYPES
	// =========================
	type RingData = {
		label: string;
		value: number;
		/** Denominator for the progress arc. */
		maxValue: number;
		/** CSS color or var. Falls back to --chart-series-1..6. */
		color?: string;
	};

	interface Props {
		data: RingData[];
		/** Fixed square size in px. Omit to fill the parent (responsive). */
		size?: number;
		/** Ring thickness in viewBox units. */
		strokeWidth?: number;
		/** Gap between concentric rings in viewBox units. */
		ringGap?: number;
		/** Inner radius of the innermost ring in viewBox units. */
		baseInnerRadius?: number;
		/** Fills with a dither or a pattern in the series colour, in place of the solid colour. */
		fill?: ChartFill;
		lineCap?: "round" | "butt";
		/** Center label when nothing is hovered. Defaults to `labels.total`. */
		defaultLabel?: string;
		formatValue?: (v: number) => string;
		/** Animate arcs on mount. */
		animate?: boolean;
		/** `"particles"` gathers particles into the shape as it enters. */
		reveal?: "particles";
		/** Glow the hovered ring. */
		showGlow?: boolean;
		/** Hovered ring index, bindable for legend hover-sync. */
		hoveredIndex?: number | null;
		onHoveredIndexChange?: (index: number | null) => void;
		minWidth?: number;
		ariaLabel?: string;
		/** Column header for the rings in the hidden table. */
		xLabel?: string;
		/** Translates the words the chart writes itself. */
		labels?: Partial<ChartLabels>;
		/** Replaces the center readout, for a number that isn't the ring's own value. */
		children?: Snippet;
		class?: string;
	}

	// =========================
	// PROPS
	// =========================
	let {
		data,
		size,
		strokeWidth = 11,
		ringGap = 6,
		baseInnerRadius = 48,
		fill,
		lineCap = "round",
		defaultLabel,
		formatValue = (v) => v.toLocaleString(),
		animate = true,
		reveal,
		showGlow = true,
		hoveredIndex = $bindable(null),
		onHoveredIndexChange,
		minWidth = 170,
		ariaLabel,
		xLabel = "",
		labels,
		children,
		class: className,
	}: Props = $props();

	const propsId = $props.id();
	const uid = `hr-ring-${propsId}`;

	// =========================
	// DERIVED
	// =========================
	const words = $derived(chartLabels(labels));
	const resting = $derived(defaultLabel ?? words.total);
	const rings = $derived.by(() =>
		data.map((d, i) => {
			const radius = baseInnerRadius + i * (strokeWidth + ringGap) + strokeWidth / 2;
			const progress = d.maxValue > 0 ? Math.max(0, Math.min(1, d.value / d.maxValue)) : 0;
			return {
				...d,
				index: i,
				radius,
				progress,
				color: d.color ?? `var(--chart-series-${(i % 6) + 1})`,
			};
		}),
	);
	const maxRadius = $derived(
		rings.length ? rings[rings.length - 1].radius + strokeWidth / 2 : baseInnerRadius,
	);
	const vb = $derived(maxRadius * 2 + 4);
	const center = $derived(vb / 2);
	const total = $derived(data.reduce((sum, d) => sum + d.value, 0));
	const table = $derived(
		chartTable(
			rings,
			(d) => d.label,
			[
				{ label: resting, value: (d) => d.value },
				{ label: words.shareOfGoal, value: (d) => d.progress, format: shareText },
			],
			formatValue,
			{ xLabel, labels: words },
		),
	);
	const hoveredRing = $derived(hoveredIndex != null ? (rings[hoveredIndex] ?? null) : null);

	// =========================
	// FUNCTIONS
	// =========================
	function setHover(index: number | null) {
		hoveredIndex = index;
		onHoveredIndexChange?.(index);
	}

	function withParticles(host: HTMLElement) {
		return playOver(host, async () => {
			const { ringParticles } = await import("#src/charts/reveal/marks.js");
			return () => ringParticles(host, { rings, center, strokeWidth, lineCap });
		});
	}
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
<div
	class={[cn("hr-ring", className), { glow: showGlow }]}
	style:width={size ? `${size}px` : "100%"}
	style:min-width="{minWidth}px"
	{@attach reveal === "particles" && withParticles}
>
	<!-- WHY: one ring has nothing to step through, so it isn't a tab stop. -->
	<ChartPlot
		class="hr-ring-plot"
		label={ariaLabel ?? `${resting}: ${formatValue(total)}`}
		{table}
		onStep={rings.length > 1 ? setHover : undefined}
	>
		<svg viewBox="0 0 {vb} {vb}" aria-hidden="true">
			<g transform="rotate(-90 {center} {center})">
				{#each rings as ring (ring.index)}
					<circle
						class="track"
						cx={center}
						cy={center}
						r={ring.radius}
						fill="none"
						stroke={ring.color}
						stroke-width={strokeWidth}
					/>
				{/each}
				{#if fill}
					{#each rings as ring (ring.index)}
						{#if fill === "dither"}
							<DitherTile
								id="{uid}-{ring.index}"
								color={ring.color}
								width={vb}
								height={vb}
								cell={2}
								density={(x, y) => {
									const angle = Math.atan2(y - center, x - center);
									return rampDensity(arcProgress(angle, ring.progress * Math.PI * 2), 0.2, 1);
								}}
							/>
						{:else}
							<PatternTile
								id="{uid}-{ring.index}"
								tile={FILL_TILES[fill]}
								color={ring.color}
								tint={FILL_TINT}
								transform="rotate(90 {center} {center})"
							/>
						{/if}
					{/each}
				{/if}
				{#each rings as ring (ring.index)}
					{const dimmed = $derived(hoveredIndex !== null && hoveredIndex !== ring.index)}
					<circle
						class={["fill", { animate }]}
						role="presentation"
						cx={center}
						cy={center}
						r={ring.radius}
						pathLength="100"
						fill="none"
						stroke={fill ? `url(#${uid}-${ring.index})` : ring.color}
						stroke-width={strokeWidth}
						stroke-linecap={lineCap}
						style:stroke-dashoffset={100 - ring.progress * 100}
						style:opacity={dimmed ? 0.25 : 1}
						style:animation-delay="{160 + ring.index * 120}ms"
						style:--ring-color={ring.color}
						onmouseenter={() => setHover(ring.index)}
						onmouseleave={() => setHover(null)}
					></circle>
				{/each}
			</g>
		</svg>

		<div class={["center", { custom: children }]}>
			{#if children}
				{@render children()}
			{:else}
				<span class="value">
					<AnimatedValue value={hoveredRing ? hoveredRing.value : total} format={formatValue} />
				</span>
				{#key hoveredRing?.label ?? resting}
					<span class="label">{hoveredRing ? hoveredRing.label : resting}</span>
				{/key}
			{/if}
		</div>
	</ChartPlot>
</div>
