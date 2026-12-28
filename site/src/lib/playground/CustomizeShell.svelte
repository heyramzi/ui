<script lang="ts">
	import type { Settings } from "#lib/Viewer.svelte";

	// The panel's place while its controls load: the same rows at the same heights, so nothing moves.
	let { rows, more }: Settings = $props();
</script>

<div class="@container" aria-hidden="true">
	<p class="flex min-h-7 items-center text-(length:--text-control) font-semibold">Customize</p>
	<div class="mt-3 @2xl:grid @2xl:grid-cols-2 @2xl:gap-x-12">
		{#each rows as row (row.name)}
			<div class={row.kind === "color" ? "pb-8" : ""}>
				<div class="flex min-h-9 items-center gap-3 any-pointer-coarse:min-h-12">
					<span class="flex-1 text-(length:--text-control) leading-tight">{row.label}</span>
					<span class="h-7 w-42 rounded-(--radius-lg) bg-foreground/4"></span>
				</div>
			</div>
		{/each}
	</div>
	{#if more}<div class="mt-2 h-7"></div>{/if}
</div>
