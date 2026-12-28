<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { ProgressiveBlur } from "@heyramzi/ui/effects/progressive-blur";
	import type { PlayProps } from "#lib/playground/play.js";

	let { props }: PlayProps<ComponentProps<typeof ProgressiveBlur>> = $props();
</script>

<div class="relative h-64 w-full max-w-lg overflow-hidden rounded-xl">
	<img src="/demos/office.webp" alt="Pink chairs around a table" class="size-full object-cover" />
	<ProgressiveBlur class="absolute inset-0" {...props} />
</div>
