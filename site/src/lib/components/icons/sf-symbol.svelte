<script lang="ts">
	import { CANVAS, sfSymbolExports, sfSymbols } from "@heyramzi/ui/icons/sf-symbols";

	interface Props {
		name: string;
		/** Draws the `sfSymbolExports` shape at this point size, in its own box and opacity. Without it, the symbol sits on the shared canvas and `class` sizes it. */
		pt?: number;
		class?: string;
	}

	let { name, pt, class: className }: Props = $props();

	let onCanvas = $derived(sfSymbols[name]);
	let ownSize = $derived(sfSymbolExports[name]);
</script>

{#if pt !== undefined}
	{#if ownSize}
		<svg
			viewBox="0 0 {ownSize.w} {ownSize.h}"
			width={(ownSize.w * pt) / ownSize.units}
			height={(ownSize.h * pt) / ownSize.units}
			class={className}
			fill="currentColor"
			fill-opacity={ownSize.opacity}
			aria-hidden="true"
		>
			{#each ownSize.paths as d (d)}<path {d} />{/each}
		</svg>
	{/if}
{:else if onCanvas}
	<svg viewBox="0 0 {CANVAS} {CANVAS}" class={className} fill="currentColor" aria-hidden="true">
		<g transform="translate({(CANVAS - onCanvas.w) / 2} {(CANVAS - onCanvas.h) / 2})">
			{#each onCanvas.paths as d (d)}<path {d} />{/each}
		</g>
	</svg>
{/if}
