<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { WaterfallChart } from "@heyramzi/ui/charts";
	import type { PlayProps } from "#lib/playground/play.js";

	type WaterfallChartProps = ComponentProps<typeof WaterfallChart>;
	let { props, data }: PlayProps<WaterfallChartProps, "data", WaterfallChartProps["data"]> =
		$props();
</script>

<WaterfallChart {data} {...props} />
