<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { FunnelChart } from "@heyramzi/ui/charts";
	import type { PlayProps } from "#lib/playground/play.js";

	type FunnelChartProps = ComponentProps<typeof FunnelChart>;
	let { props, data }: PlayProps<FunnelChartProps, "data", FunnelChartProps["data"]> = $props();
</script>

<FunnelChart {data} {...props} />
