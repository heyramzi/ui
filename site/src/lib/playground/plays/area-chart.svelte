<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { AreaChart } from "@heyramzi/ui/charts";
	import type { PlayProps } from "#lib/playground/play.js";
	import type { Row } from "#lib/playground/sample.js";

	let { props, data }: PlayProps<ComponentProps<typeof AreaChart<Row>>, "data" | "xKey"> = $props();
</script>

<AreaChart {data} xKey="period" {...props} />
