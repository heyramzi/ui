<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { NumberChart } from "@heyramzi/ui/charts";
	import type { PlayProps } from "#lib/playground/play.js";

	let { props }: PlayProps<ComponentProps<typeof NumberChart>> = $props();
</script>

<NumberChart class="w-full max-w-72" {...props} />
