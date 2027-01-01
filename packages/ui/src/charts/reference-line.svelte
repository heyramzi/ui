<script lang="ts" module>
	/** A target the data is judged against: a deal, a budget, a limit. */
	export type ChartReference = {
		value: number;
		/** Already formatted, figure included: "Deal €61,500". */
		label: string;
		/** A status token when crossing it means something, e.g. `var(--destructive)`. */
		color?: string;
	};

	/** A moment or a place on the x axis: today, a launch, a price change. */
	export type ChartXReference = {
		/** In the form `xKey` holds: a date on a time axis, one of the names on a text axis. */
		value: Date | number | string;
		label: string;
		color?: string;
	};
</script>

<script lang="ts">
	/*
	 * A dashed rule across the plot at a fixed value, labelled at its start. On horizontal bars, and
	 * for an x value, it stands up and its label sits over the plot on the side with more room.
	 * Drawn inside a layerchart `<Svg>`. The chart widens its value axis to keep it in view. The x
	 * axis is the data's own, so an x value outside it draws nothing.
	 */
	import "#src/charts/reference-line.css";
	import { AnnotationLine, getChartContext } from "layerchart";

	interface Props {
		reference: ChartReference | ChartXReference;
		/** Stands the line up on the x axis: an x value, or a chart whose values run left to right. */
		upright?: boolean;
		/** Puts the label at the end of the line, for data that starts right above it. */
		atEnd?: boolean;
		/** Runs the card's colour under the dashes, so they show over a bar of their own shade. */
		edge?: boolean;
	}

	let { reference, upright = false, atEnd = false, edge = false }: Props = $props();

	const ctx = getChartContext();
	const scale = $derived(upright ? ctx.xScale : ctx.yScale);
	// A text x axis is a band scale, which places a name at its band's left edge.
	const at = $derived(Number(scale(reference.value)) + (scale.bandwidth?.() ?? 0) / 2);
	const late = $derived(upright && at > ctx.width / 2);
	// WHY the domain too: a scale with one date puts every date in the middle of the plot.
	const single = $derived.by(() => {
		const ends = scale.bandwidth ? [] : scale.domain().map(Number);
		return ends.length > 0 && ends.every((end: number) => end === ends[0]) ? ends[0] : undefined;
	});
	const inside = $derived(
		!upright ||
			(at >= -0.5 &&
				at <= ctx.width + 0.5 &&
				(single === undefined || Number(reference.value) === single)),
	);
	const stroke = $derived(reference.color ?? "var(--foreground)");
</script>

{#if inside}
	<g class="hr-reference-line" style:--hr-reference-color={stroke}>
		{#if edge}
			<line
				class="hr-reference-edge"
				x1={upright ? at : 0}
				x2={upright ? at : ctx.width}
				y1={upright ? 0 : at}
				y2={upright ? ctx.height : at}
			/>
		{/if}
		{#if upright}
			<AnnotationLine
				x={reference.value}
				label={reference.label}
				labelPlacement="top"
				props={{
					line: { x1: at, x2: at },
					label: { x: at, y: 0, verticalAnchor: "end", textAnchor: late ? "end" : "start" },
				}}
			/>
		{:else}
			<AnnotationLine
				y={reference.value}
				label={reference.label}
				labelPlacement={atEnd ? "top-right" : "top-left"}
			/>
		{/if}
	</g>
{/if}
