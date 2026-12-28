<script lang="ts">
	import { page } from "$app/state";
	import { browser } from "$app/env";
	import { loadExamples } from "#lib/examples/index.js";
	import type { ApiPart } from "#lib/ComponentApi.svelte";
	import { cardBySlug } from "#lib/nav.js";
	import { receive } from "#lib/playground/link.svelte.js";
	import Play from "#lib/playground/Play.svelte";
	import { hasPlay, loadPlay } from "#lib/playground/play.js";
	import { Playground } from "#lib/playground/playground.svelte.js";
	import { loadEntry } from "#lib/registry.js";

	// One component alone, for the workbench's iframe: the frame's width is the viewport, so
	// breakpoints work. `?c=<slug>` picks it, `&examples=1` adds the page's other examples.
	const slug = $derived(browser ? (page.url.searchParams.get("c") ?? "") : "");
	const all = $derived(browser && page.url.searchParams.has("examples"));
	/** `&play=1` draws the live instance, on the values in the URL and then on the parent's. */
	const live = $derived(browser && page.url.searchParams.has("play") && hasPlay(slug));
	const loading = $derived(cardBySlug(slug) && !live ? load(slug, all) : null);
	const playing = $derived(live ? open(slug, page.url.searchParams) : null);

	async function open(name: string, params: Pick<URLSearchParams, "get">) {
		const [play, api] = await Promise.all([loadPlay(name), import("#lib/component-api.json")]);
		if (!play) throw new Error(`playground: "${name}" has no instance`);
		const pages: Record<string, ApiPart[]> = api.default;
		const title = cardBySlug(name)?.title ?? name;
		const playground = new Playground({ slug: name, title, parts: pages[name] ?? [], play });
		playground.read(params);
		return playground;
	}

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

{#if playing}
	{#await playing then playground}
		<div
			data-frame-ready
			class="grid min-h-dvh grid-cols-1 place-items-center content-center bg-card px-4 py-10 sm:px-10"
			{@attach () => receive(playground)}
		>
			<Play {playground} />
		</div>
	{:catch}
		<p class="p-10 text-center text-sm text-muted-foreground">This demo didn't load. Reload it.</p>
	{/await}
{:else if loading}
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
