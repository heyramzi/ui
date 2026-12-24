<script lang="ts">
	import type { Snippet } from "svelte";

	// A framed block with a control band on top: the live preview, the install command. The card
	// sits under the band as well as the body, because the band's tint is see-through and turned a
	// second grey wherever the page canvas showed behind it.
	let { id, band, children }: { id?: string; band: Snippet; children: Snippet } = $props();
</script>

<section {id} class="overflow-hidden rounded-(--radius-xl) border border-border bg-card">
	<header class="flex h-11 items-center gap-2 border-b border-border bg-muted/40 px-1.5">
		{@render band()}
	</header>
	{@render children()}
</section>
