<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { SankeyChart } from "@heyramzi/ui/charts";
	import type { PlayProps } from "#lib/playground/play.js";

	type SankeyChartProps = ComponentProps<typeof SankeyChart>;
	let { props, data }: PlayProps<SankeyChartProps, "data", SankeyChartProps["data"]> = $props();
</script>

<SankeyChart {data} {...props} />
