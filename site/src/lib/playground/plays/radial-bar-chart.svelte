<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { RadialBarChart } from "@heyramzi/ui/charts";
	import type { PlayProps } from "#lib/playground/play.js";

	type RadialBarChartProps = ComponentProps<typeof RadialBarChart>;
	let { props, data }: PlayProps<RadialBarChartProps, "data", RadialBarChartProps["data"]> =
		$props();
</script>

<RadialBarChart {data} {...props} />
