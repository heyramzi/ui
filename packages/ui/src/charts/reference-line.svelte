<script lang="ts" module>
	/** A target the data is judged against: a deal, a budget, a limit. */
	export type ChartReference = {
		value: number;
		/** Already formatted, figure included: "Deal €61,500". */
		label: string;
		/** A status token when crossing it means something, e.g. `var(--destructive)`. */
		color?: string;
	};
</script>

<script lang="ts">
	/*
	 * A dashed rule across the plot at a fixed value, labelled at its start. On horizontal bars it
	 * stands up, and its label sits over the plot on the side with more room.
	 * Drawn inside a layerchart `<Svg>`; the chart widens its domain to keep it in view.
	 */
	import "#src/charts/reference-line.css";
	import { AnnotationLine, getChartContext } from "layerchart";

	interface Props {
		reference: ChartReference;
		/** The chart's values run left to right. */
		upright?: boolean;
		/** Puts the label at the end of the line, for data that starts right above it. */
		atEnd?: boolean;
		/** Runs the card's colour under the dashes, so they show over a bar of their own shade. */
		edge?: boolean;
	}

	let { reference, upright = false, atEnd = false, edge = false }: Props = $props();

	const ctx = getChartContext();
	const late = $derived(upright && Number(ctx.xScale(reference.value)) > ctx.width / 2);
	const at = $derived(Number((upright ? ctx.xScale : ctx.yScale)(reference.value)));
	const stroke = $derived(reference.color ?? "var(--foreground)");
</script>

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
			props={{ label: { y: 0, verticalAnchor: "end", textAnchor: late ? "end" : "start" } }}
		/>
	{:else}
		<AnnotationLine
			y={reference.value}
			label={reference.label}
			labelPlacement={atEnd ? "top-right" : "top-left"}
		/>
	{/if}
</g>
