<script lang="ts" module>
	import { Atom, Graph, Layout, Palette } from "phosphor-svelte";

	/** One mark per level: a value, a single part, parts joined together, a whole screen. */
	const MARK = { token: Palette, atom: Atom, molecule: Graph, organism: Layout } as const;
</script>

<script lang="ts">
	import { LAYER_TITLE } from "#lib/workbench/kit.js";
	import type { Layer } from "#lib/workbench/types.js";

	let {
		layer,
		label = false,
	}: {
		layer: Layer;
		/** Names the level for a screen reader and on hover, where no word beside it does. */
		label?: boolean;
	} = $props();

	const Mark = $derived(MARK[layer]);
	const name = $derived(LAYER_TITLE[layer].slice(0, -1));
</script>

<span class="inline-flex shrink-0 text-muted-foreground" title={label ? name : undefined}>
	<Mark aria-hidden="true" size={16} class="size-4" />
	{#if label}<span class="sr-only">{name}</span>{/if}
</span>
