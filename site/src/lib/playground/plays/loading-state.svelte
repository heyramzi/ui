<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { PixelLoader } from "@heyramzi/ui/ai/loading-state";
	import type { PlayProps } from "#lib/playground/play.js";

	let { props }: PlayProps<ComponentProps<typeof PixelLoader>> = $props();
</script>

<PixelLoader {...props} />
