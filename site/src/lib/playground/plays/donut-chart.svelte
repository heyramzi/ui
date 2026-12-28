<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { DonutChart } from "@heyramzi/ui/charts";
	import type { PlayProps } from "#lib/playground/play.js";
	import type { Row } from "#lib/playground/sample.js";

	let {
		props,
		data,
	}: PlayProps<
		ComponentProps<typeof DonutChart<Row>>,
		"data" | "valueKey" | "labelKey" | "colorKey"
	> = $props();
</script>

<DonutChart {data} valueKey="value" labelKey="label" colorKey="color" {...props} />
