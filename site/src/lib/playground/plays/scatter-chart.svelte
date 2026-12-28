<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { ScatterChart } from "@heyramzi/ui/charts";
	import type { PlayProps } from "#lib/playground/play.js";
	import type { Row } from "#lib/playground/sample.js";

	type Fixed = "data" | "xKey" | "yKey" | "sizeKey" | "nameKey";
	let { props, data }: PlayProps<ComponentProps<typeof ScatterChart<Row>>, Fixed> = $props();
</script>

<ScatterChart {data} xKey="hours" yKey="margin" sizeKey="revenue" nameKey="client" {...props} />
