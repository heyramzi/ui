<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { RadarChart } from "@heyramzi/ui/charts";
	import type { PlayProps } from "#lib/playground/play.js";
	import type { Row } from "#lib/playground/sample.js";

	let {
		props,
		data,
	}: PlayProps<ComponentProps<typeof RadarChart<Row>>, "data" | "xKey"> = $props();
</script>

<RadarChart {data} xKey="area" {...props} />
