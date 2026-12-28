<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { AnimatedBeam } from "@heyramzi/ui/effects/animated-beam";
	import type { PlayProps } from "#lib/playground/play.js";

	type Ends = "containerRef" | "fromRef" | "toRef";
	let { props }: PlayProps<ComponentProps<typeof AnimatedBeam>, Ends> = $props();

	let box = $state<HTMLElement | null>(null);
	let from = $state<HTMLElement | null>(null);
	let to = $state<HTMLElement | null>(null);
</script>

<div bind:this={box} class="relative flex w-full max-w-80 items-center justify-between">
	<div bind:this={from} class="z-1 rounded-xl border border-border bg-card p-3 text-xs">
		ClickUp
	</div>
	<div bind:this={to} class="z-1 rounded-xl border border-border bg-card p-3 text-xs">Sheets</div>
	<AnimatedBeam containerRef={box} fromRef={from} toRef={to} {...props} />
</div>
