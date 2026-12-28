<script lang="ts">
	import type { Playground } from "#lib/playground/playground.svelte.js";

	// The live instance itself, for a page or for the workbench's frame.
	let { playground }: { playground: Playground } = $props();

	const Instance = $derived(playground.play.component);
	// A chart's `reveal` plays once, so picking one draws the chart anew.
	const reveal = $derived("reveal" in playground.props && playground.props.reveal);
</script>

{#key playground.replays ? playground.query : reveal}
	<svelte:boundary>
		<Instance props={playground.props} data={playground.sample?.data ?? []} />
		{#snippet failed(_error, reset)}
			<button
				type="button"
				onclick={() => {
					playground.reset();
					reset();
				}}
			>
				Reset
			</button>
		{/snippet}
	</svelte:boundary>
{/key}
