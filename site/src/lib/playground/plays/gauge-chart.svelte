<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { GaugeChart } from "@heyramzi/ui/charts";
	import type { PlayProps } from "#lib/playground/play.js";

	let { props }: PlayProps<ComponentProps<typeof GaugeChart>> = $props();
</script>

<GaugeChart {...props} />
