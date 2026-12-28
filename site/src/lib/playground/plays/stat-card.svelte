<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { StatCard } from "@heyramzi/ui/charts";
	import type { PlayProps } from "#lib/playground/play.js";
	import type { Row } from "#lib/playground/sample.js";

	let {
		props,
		data,
	}: PlayProps<ComponentProps<typeof StatCard<Row>>, "data" | "xKey" | "yKey"> = $props();
</script>

<StatCard class="w-full max-w-80" {data} xKey="i" yKey="v" {...props} />
