<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import { area, curveLinear, line, type CurveFactory } from "d3-shape";
	import { getChartContext } from "layerchart";
	import { areaDitherPath, flattenLine } from "#src/charts/dither.js";
	import { FILL_TINT } from "#src/charts/fills.js";
	import { plotX } from "#src/charts/plot-x.js";

	// =========================
	// TYPES
	// =========================
	type Point = { x: number; y: number; floor: number } | null;

	interface Props {
		/** Clip id, unique to this series. */
		id: string;
		/** The series' line, as a key in the chart's rows. */
		y: string;
		/** The key of the line it's stacked on. Zero when unset. */
		base?: string;
		color: string;
		/** The curve the series' line is drawn with, so both share one edge. */
		curve?: CurveFactory;
		mask?: string;
	}

	// =========================
	// PROPS
	// =========================
	let { id, y, base, color, curve = curveLinear, mask }: Props = $props();

	const ctx = getChartContext<Record<string, unknown>>();

	// =========================
	// FUNCTIONS
	// =========================
	const drawn = (p: Point) => p !== null;
	const px = (p: Point) => p?.x ?? 0;
	const py = (p: Point) => p?.y ?? 0;
	const pf = (p: Point) => p?.floor ?? 0;

	// =========================
	// DERIVED
	// =========================
	const points = $derived(
		ctx.flatData.map((row): Point =>
			row[y] == null
				? null
				: {
						x: plotX(ctx, row),
						y: Number(ctx.yScale(row[y])),
						floor: Number(ctx.yScale(base ? row[base] : 0)),
					},
		),
	);
	const edge = $derived(line<Point>(px, py).defined(drawn).curve(curve)(points) ?? "");
	const shape = $derived(area<Point>(px, pf, py).defined(drawn).curve(curve)(points) ?? "");
	const floor = $derived(line<Point>(px, pf).defined(drawn).curve(curve)(points) ?? "");
	const cells = $derived(areaDitherPath(flattenLine(edge), flattenLine(floor)));
</script>

<!-- =========================== -->
<!-- AREA DITHER -->
<!-- =========================== -->
<defs>
	<clipPath {id}><path d={shape} /></clipPath>
</defs>
<g {mask}>
	<path d={shape} style:fill={color} fill-opacity={FILL_TINT} />
	<path d={cells} style:fill={color} clip-path="url(#{id})" shape-rendering="crispEdges" />
</g>
