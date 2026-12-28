<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Legend } from "@heyramzi/ui/charts";
	import type { PlayProps } from "#lib/playground/play.js";

	type LegendProps = ComponentProps<typeof Legend>;
	let { props, data }: PlayProps<LegendProps, "items", LegendProps["items"]> = $props();
</script>

<Legend items={data} {...props} />
