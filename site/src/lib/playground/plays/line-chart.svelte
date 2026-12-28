<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { LineChart } from "@heyramzi/ui/charts";
	import type { PlayProps } from "#lib/playground/play.js";
	import type { Row } from "#lib/playground/sample.js";

	let { props, data }: PlayProps<ComponentProps<typeof LineChart<Row>>, "data" | "xKey"> = $props();
</script>

<LineChart {data} xKey="period" {...props} />
