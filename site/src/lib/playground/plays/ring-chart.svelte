<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { RingChart } from "@heyramzi/ui/charts";
	import type { PlayProps } from "#lib/playground/play.js";

	type RingChartProps = ComponentProps<typeof RingChart>;
	let { props, data }: PlayProps<RingChartProps, "data", RingChartProps["data"]> = $props();
</script>

<RingChart {data} {...props} />
