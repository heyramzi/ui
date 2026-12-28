<script lang="ts">
	import { onMount } from "svelte";
	import { page } from "$app/state";
	import api from "#lib/component-api.json";
	import type { ApiPart } from "#lib/ComponentApi.svelte";
	import { cardBySlug } from "#lib/nav.js";
	import Controls from "#lib/playground/Controls.svelte";
	import { keepInUrl } from "#lib/playground/link.svelte.js";
	import { loadPlay, playable } from "#lib/playground/play.js";
	import { Playground } from "#lib/playground/playground.svelte.js";
	import Stage from "#lib/workbench/Stage.svelte";
	import { StageSettings } from "#lib/workbench/stage.svelte.js";

	// The engine with no design on it, to try a part: `/workbench/playground?c=<slug>`.
	const parts: Record<string, ApiPart[]> = api;
	const settings = new StageSettings();
	let playground = $state.raw<Playground>();

	onMount(async () => {
		const slug = page.url.searchParams.get("c") ?? "button";
		const play = await loadPlay(slug);
		if (!play) return;
		const next = new Playground({
			slug,
			title: cardBySlug(slug)?.title ?? slug,
			parts: parts[slug] ?? [],
			play,
		});
		next.read(page.url.searchParams);
		playground = next;
	});

	keepInUrl(() => playground);
</script>

<svelte:head>
	<title>Playground | heyramzi/ui</title>
	<meta name="robots" content="noindex" />
</svelte:head>

{#if playground}
	<div class="grid h-dvh grid-cols-[minmax(0,1fr)_24rem]">
		<Stage
			slug={playground.slug}
			{settings}
			{playground}
			onkeydown={() => {}}
			onplayed={() => {}}
		/>
		<div class="flex min-h-0 flex-col gap-4 overflow-y-auto p-4">
			<Controls {playground} />
			<pre data-code class="overflow-x-auto text-xs">{playground.code}</pre>
			<details>
				<summary>Prompt</summary>
				<pre data-prompt class="overflow-x-auto text-xs">{playground.prompt}</pre>
			</details>
		</div>
	</div>
{:else}
	<ul class="columns-3 p-4 text-sm">
		{#each playable as slug (slug)}
			<li><a href="/workbench/playground?c={slug}" data-sveltekit-reload>{slug}</a></li>
		{/each}
	</ul>
{/if}
