<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { TimeSeriesChart } from "@heyramzi/ui/charts";
	import type { PlayProps } from "#lib/playground/play.js";

	type TimeSeriesChartProps = ComponentProps<typeof TimeSeriesChart>;
	let { props, data }: PlayProps<TimeSeriesChartProps, "data", TimeSeriesChartProps["data"]> =
		$props();
</script>

<TimeSeriesChart {data} {...props} />
