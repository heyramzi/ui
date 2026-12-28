<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { HeatmapChart } from "@heyramzi/ui/charts";
	import type { PlayProps } from "#lib/playground/play.js";

	type HeatmapChartProps = ComponentProps<typeof HeatmapChart>;
	let { props, data }: PlayProps<HeatmapChartProps, "data", HeatmapChartProps["data"]> = $props();
</script>

<HeatmapChart {data} {...props} />
