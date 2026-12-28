<script lang="ts">
	import type { Snippet } from "svelte";
	import { holdSteady } from "#lib/hold-steady.js";

	// A grey bar with a white panel set into it: the live preview, the install command. The panel is
	// one radius step inside the frame, so the two curves run parallel. `below` is a second panel.
	let {
		id,
		band,
		below,
		children,
	}: { id?: string; band: Snippet; below?: Snippet; children: Snippet } = $props();

	let panel = $state<HTMLElement>();
</script>

<section {id} class="@container scroll-mt-24 rounded-(--radius-2xl) bg-muted/70 p-1">
	<header class="flex flex-wrap items-center gap-x-2 gap-y-1 px-1.5 pt-1.5 pb-2.5">
		{@render band()}
	</header>
	<!-- A grid, so the preview fills the panel when the panel is held taller than it. -->
	<div
		bind:this={panel}
		class="grid grid-cols-[minmax(0,1fr)] overflow-hidden rounded-(--radius-xl) bg-card shadow-card"
	>
		{@render children()}
	</div>
	{#if below}
		<div
			data-steady
			class="mt-1 rounded-(--radius-xl) bg-card shadow-card noscript:hidden"
			{@attach holdSteady(() => panel)}
		>
			{@render below()}
		</div>
	{/if}
</section>
