<script lang="ts">
	import { page } from "$app/state";
	import { browser } from "$app/env";
	import { loadExamples } from "#lib/examples/index.js";
	import { cardBySlug } from "#lib/nav.js";
	import { loadEntry } from "#lib/registry.js";

	// One component alone on the page, for the workbench's iframe: the frame's width is then the
	// viewport, so breakpoints and overlays behave as they do in an app. `?c=<slug>` picks it, and
	// `&examples=1` adds the page's other examples under the main demo.
	const slug = $derived(browser ? (page.url.searchParams.get("c") ?? "") : "");
	const all = $derived(browser && page.url.searchParams.has("examples"));
	const loading = $derived(cardBySlug(slug) ? load(slug, all) : null);

	async function load(name: string, withExamples: boolean) {
		const [entry, examples] = await Promise.all([
			loadEntry(name),
			withExamples ? loadExamples(name) : [],
		]);
		return { entry, examples };
	}
</script>

<svelte:head>
	<title>Workbench frame | heyramzi/ui</title>
	<meta name="robots" content="noindex" />
</svelte:head>

{#if loading}
	{#await loading then { entry, examples }}
		<div
			data-frame-ready
			class="grid min-h-dvh grid-cols-1 content-center gap-12 bg-card px-4 py-10 sm:px-10"
		>
			<div class="grid min-w-0 grid-cols-1 place-items-center"><entry.component /></div>
			{#each examples as example (example.name)}
				<section class="min-w-0">
					<h2 class="mb-4 text-center text-xs text-muted-foreground">{example.title}</h2>
					<div class="grid min-w-0 grid-cols-1 place-items-center"><example.component /></div>
				</section>
			{/each}
		</div>
	{:catch}
		<p class="p-10 text-center text-sm text-muted-foreground">This demo didn't load. Reload it.</p>
	{/await}
{/if}
