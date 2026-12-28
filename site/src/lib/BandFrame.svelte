<script lang="ts">
	import type { Snippet } from "svelte";

	// A grey bar with a white panel set into it: the live preview, the install command. The panel is
	// one radius step inside the frame, so the two curves run parallel.
	let { id, band, children }: { id?: string; band: Snippet; children: Snippet } = $props();
</script>

<section {id} class="@container scroll-mt-24 rounded-(--radius-2xl) bg-muted/70 p-1">
	<header class="flex flex-wrap items-center gap-x-2 gap-y-1 px-1.5 pt-1.5 pb-2.5">
		{@render band()}
	</header>
	<div class="overflow-hidden rounded-(--radius-xl) bg-card shadow-card">
		{@render children()}
	</div>
</section>
