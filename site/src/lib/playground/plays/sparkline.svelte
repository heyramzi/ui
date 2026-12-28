<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Sparkline } from "@heyramzi/ui/charts";
	import type { PlayProps } from "#lib/playground/play.js";
	import type { Row } from "#lib/playground/sample.js";

	let {
		props,
		data,
	}: PlayProps<ComponentProps<typeof Sparkline<Row>>, "data" | "xKey" | "yKey"> = $props();
</script>

<div class="w-64">
	<Sparkline {data} xKey="i" yKey="v" {...props} />
</div>
