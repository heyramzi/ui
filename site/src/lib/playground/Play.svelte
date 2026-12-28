<script lang="ts">
	import type { Playground } from "#lib/playground/playground.svelte.js";

	// The live instance itself, for a page or for the workbench's frame.
	let { playground }: { playground: Playground } = $props();

	const Instance = $derived(playground.play.component);
</script>

{#key playground.replays && playground.query}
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
