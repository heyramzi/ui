<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { TreemapChart } from "@heyramzi/ui/charts";
	import type { PlayProps } from "#lib/playground/play.js";

	type TreemapChartProps = ComponentProps<typeof TreemapChart>;
	let { props, data }: PlayProps<TreemapChartProps, "data", TreemapChartProps["data"]> = $props();
</script>

<TreemapChart {data} {...props} />
