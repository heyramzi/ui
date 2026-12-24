<script lang="ts">
	import { categoryId, type PageLink } from "#lib/nav.js";
	import DocHeading from "#lib/DocHeading.svelte";
	import PageHeading from "#lib/PageHeading.svelte";
	import Tile from "#lib/Tile.svelte";

	let { data } = $props();
	const section = $derived(data.section);
	const count = $derived(section.categories.reduce((n, c) => n + c.items.length, 0));
	// Shown on the page too: a bare grid of demos read as a soft 404 to Google (TSK-4960).
	const lede = $derived(
		`Each of the ${count} pages here has a live demo, the source and the props.`,
	);

	// A demo is keyed by its slug, a full page by its address, as in +page.ts.
	const keyOf = (item: string | PageLink) => (typeof item === "string" ? item : item.href);

	// Whole screens. Squeezed to a tile's width, their columns collapse to slivers.
	const wide = new Set(["/work", "threaded-inbox", "list-page", "dashboard", "kanban-board"]);
</script>

<svelte:head>
	<title>{section.title} | heyramzi/ui</title><meta name="description" content={lede} />
</svelte:head>

<div class="pb-16">
	<PageHeading title={section.title} {lede} />

	{#each section.categories as category (category.title)}
		<section class="mt-14 first-of-type:mt-0" aria-labelledby={categoryId(category.title)}>
			<DocHeading id={categoryId(category.title)} class="mb-4">{category.title}</DocHeading>
			<div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
				{#each category.items as item (keyOf(item))}
					<Tile
						entry={data.demos[keyOf(item)]}
						href={typeof item === "string" ? undefined : item.href}
						wide={wide.has(keyOf(item))}
					/>
				{/each}
			</div>
		</section>
	{/each}
</div>
