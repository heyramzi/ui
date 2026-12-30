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

	// The number each card carries counts through the whole section.
	const figures = $derived(
		new Map(section.categories.flatMap((c) => c.items).map((item, i) => [keyOf(item), i + 1])),
	);

	// Whole screens. Squeezed to a tile's width, their columns collapse to slivers.
	const wide = new Set(["/work", "threaded-inbox", "list-page", "dashboard", "kanban-board"]);
</script>

<svelte:head>
	<title>{section.title} | heyramzi/ui</title>
	<meta name="description" content={lede} />
</svelte:head>

<div>
	<div class="px-6"><PageHeading title={section.title} {lede} /></div>

	<!-- One panel a step over the canvas. Every hairline is shared, and a pointed card turns white. -->
	<div class="overflow-hidden rounded-(--radius-3xl) bg-card/50 shadow-card">
		{#each section.categories as category (category.title)}
			<section
				class="border-border not-first:border-t"
				aria-labelledby={categoryId(category.title)}
			>
				<DocHeading id={categoryId(category.title)} class="border-b border-border px-6 pt-8 pb-5">
					{category.title}
				</DocHeading>
				<div class="-mr-px -mb-px grid sm:grid-cols-2 xl:grid-cols-3">
					{#each category.items as item (keyOf(item))}
						<Tile
							entry={data.demos[keyOf(item)]}
							figure={figures.get(keyOf(item)) ?? 0}
							href={typeof item === "string" ? undefined : item.href}
							wide={wide.has(keyOf(item))}
						/>
					{/each}
				</div>
			</section>
		{/each}
	</div>
</div>
