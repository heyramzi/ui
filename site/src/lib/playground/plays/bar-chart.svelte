<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { BarChart } from "@heyramzi/ui/charts";
	import type { PlayProps } from "#lib/playground/play.js";
	import type { Row } from "#lib/playground/sample.js";

	let { props, data }: PlayProps<ComponentProps<typeof BarChart<Row>>, "data" | "xKey"> = $props();
</script>

<BarChart {data} xKey="period" {...props} />
