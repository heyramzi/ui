<script lang="ts">
	import type { Snippet } from "svelte";
	import PageHeading from "#lib/PageHeading.svelte";

	// A block that needs a whole page to show: the task app, the tour, the deck.
	let {
		title,
		from,
		blurb,
		children,
	}: { title: string; from: string; blurb?: string; children: Snippet } = $props();
</script>

<svelte:head>
	<title>{title} | heyramzi/ui</title>
	{#if blurb}<meta name="description" content={blurb} />{/if}
</svelte:head>

<div class="pb-12">
	<PageHeading {title} lede={blurb} crumbs={[{ label: "Blocks", href: "/blocks" }]}>
		{#snippet meta()}
			<code
				class="flex h-7 items-center rounded-(--radius-md) border border-border px-2.5 font-mono text-xs text-muted-foreground"
			>
				{from}
			</code>
		{/snippet}
	</PageHeading>
	<div>{@render children()}</div>
</div>
