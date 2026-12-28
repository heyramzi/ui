<script lang="ts">
	import { onMount, type Snippet } from "svelte";
	import { browser } from "$app/env";
	import { goto } from "$app/navigation";
	import { page } from "$app/state";
	import { ListMagnifyingGlass } from "phosphor-svelte";
	import { EmptyState, PrevNext, stepTo } from "@heyramzi/ui/components/list-page";
	import { Separator } from "@heyramzi/ui/shadcn/separator";
	import * as Sidebar from "@heyramzi/ui/shadcn/sidebar";
	import { examplesOf } from "#lib/examples/index.js";
	import Brand from "#lib/workbench/Brand.svelte";
	import Inspector from "#lib/workbench/Inspector.svelte";
	import { shortcutOf } from "#lib/workbench/keys.js";
	import {
		isOurs,
		itemBySlug,
		items,
		LAYER_MEANS,
		LAYER_TITLE,
		reviewUrl,
		titleOf,
	} from "#lib/workbench/kit.js";
	import KitMap from "#lib/workbench/KitMap.svelte";
	import Overview from "#lib/workbench/Overview.svelte";
	import { Queue } from "#lib/workbench/queue.svelte.js";
	import Rail from "#lib/workbench/Rail.svelte";
	import type { Played } from "#lib/workbench/recorder.js";
	import Stage from "#lib/workbench/Stage.svelte";
	import StageControls from "#lib/workbench/StageControls.svelte";
	import { StageSettings } from "#lib/workbench/stage.svelte.js";
	import Verdict from "#lib/workbench/Verdict.svelte";
	import { Verdicts } from "#lib/workbench/verdicts.svelte.js";

	// The query names the component. Only the browser reads it, so the server draws no
	// screen and the browser never flashes the map on the way to a component.
	const slug = $derived(browser ? (page.url.searchParams.get("c") ?? undefined) : undefined);
	const item = $derived(slug ? itemBySlug(slug) : undefined);

	const verdicts = new Verdicts();
	onMount(() => verdicts.load());
	// `&usage=unused` in a link opens the list on what no app uses.
	const unused = browser && page.url.searchParams.get("usage") === "unused";
	const queue = new Queue(verdicts, () => slug, unused);
	const settings = new StageSettings();

	// The map: a rule held lit, and the one under the pointer, which wins.
	let rule = $state<string>();
	let hovered = $state<string>();

	let played = $state.raw<Played[]>([]);
	let judged = $state<string>();
	let spoken = $state("");
	let stage = $state<Stage>();
	let verdictPanel = $state<Verdict>();

	// J and K walk what the rail shows. A search that hides this one leads on from it, and one that
	// hides everything leaves the whole kit to walk.
	const ids = $derived.by(() => {
		const shown = (queue.shown.length ? queue.shown : items).map((one) => one.slug);
		return !slug || shown.includes(slug) ? shown : [slug, ...shown];
	});

	const open = (next: string | null | undefined) =>
		goto(next ? reviewUrl(next) : "/workbench", { reset: false });

	function step(by: 1 | -1) {
		if (!item) {
			if (by === 1 && queue.left.length) void open(queue.left[0].slug);
			return;
		}
		const next = stepTo(ids, slug, by);
		if (next) void open(next);
	}

	/** The next in the list, then anything still to review, then the map. */
	function advance(from: string) {
		const next = stepTo(ids, from, 1) ?? queue.left.find((one) => one.slug !== from)?.slug;
		void open(next);
	}

	function approve() {
		if (!item) return;
		const { slug: done } = item;
		// Read before the verdict, which can take this one off the list.
		advance(done);
		verdicts.set(item, "approved", "", settings.seen);
		judged = done;
		spoken = `${titleOf(done)} approved`;
	}

	function flag() {
		if (!item) return;
		settings.wide = false;
		judged = item.slug;
		verdictPanel?.flag();
	}

	const SHORTCUTS: Record<string, () => void> = {
		j: () => step(1),
		k: () => step(-1),
		a: approve,
		f: flag,
		r: settings.replay,
	};
	function onkeydown(event: KeyboardEvent) {
		if (event.repeat) return;
		const run = SHORTCUTS[shortcutOf(event) ?? ""];
		if (!run) return;
		event.preventDefault();
		run();
	}
	/** The phone's list and the Filter menu open over the page, so their keys are theirs. */
	const inPopup = (event: KeyboardEvent) =>
		event.target instanceof Element && event.target.closest('[role="dialog"]') !== null;
</script>

<svelte:head>
	<title>{item ? `${titleOf(item.slug)} | Workbench` : "Workbench | heyramzi/ui"}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<svelte:window onkeydown={(event) => !inPopup(event) && onkeydown(event)} />

<p class="sr-only" role="status">{spoken}</p>

{#if browser}
	<!-- Not `persist`: every app on localhost reads the same sidebar cookie. -->
	<Sidebar.Provider
		persist={false}
		bind:open={() => !settings.wide, (open) => (settings.wide = !open)}
		style="--sidebar-width: 17rem"
		class={[!item && "max-lg:flex-col max-lg:overflow-y-auto"]}
	>
		{#if item}
			<Rail {verdicts} {queue} current={slug} {judged} />
			{@render inset(review)}
		{:else}
			<Overview
				{verdicts}
				next={queue.left[0]}
				left={queue.left.length}
				bind:rule
				onhover={(id) => (hovered = id)}
			/>
			{@render inset(slug ? missing : map)}
		{/if}
	</Sidebar.Provider>
{/if}

{#snippet inset(content: Snippet)}
	<!-- On a phone the map runs on under the overview, and the page around both scrolls. -->
	<Sidebar.Inset
		id="content"
		tabindex={-1}
		class={["min-w-0 bg-card outline-none lg:overflow-hidden", !item && "max-lg:flex-none"]}
	>
		{@render content()}
	</Sidebar.Inset>
{/snippet}

{#snippet map()}
	<KitMap {verdicts} rule={hovered ?? rule} />
{/snippet}

{#snippet missing()}
	<EmptyState
		icon={ListMagnifyingGlass}
		title="No component is called {slug}"
		actionLabel="Open the map"
		actionHref="/workbench"
		class="min-h-80"
	/>
{/snippet}

{#snippet review()}
	{#if item && slug}
		<header
			class="flex flex-wrap items-center gap-x-3 border-b border-border px-2 lg:pr-3 lg:pl-5 xl:min-h-13 xl:flex-nowrap"
		>
			<Sidebar.Trigger class="lg:hidden" aria-label="Components" />
			<div class="flex min-w-0 flex-1 items-baseline gap-2 py-2 max-xl:order-1">
				<h1 class="truncate text-lg font-semibold tracking-tight">{titleOf(slug)}</h1>
				<span class="text-xs text-muted-foreground max-sm:hidden">
					{LAYER_TITLE[item.layer].slice(0, -1)}
					{isOurs(item) ? "made by us" : "from shadcn"}<span class="max-2xl:hidden">
						: {LAYER_MEANS[item.layer]}
					</span>
				</span>
			</div>
			<div
				class="flex items-center gap-2 max-xl:order-3 max-xl:w-full max-xl:py-2 max-lg:-mx-2 max-lg:w-[calc(100%+1rem)] max-lg:overflow-x-auto max-lg:border-t max-lg:border-border max-lg:px-3 max-lg:[scrollbar-width:none]"
			>
				<StageControls {settings} examples={examplesOf(slug).length} />
			</div>
			<Separator orientation="vertical" class="h-5 max-xl:hidden" />
			<div class="max-xl:order-2">
				<PrevNext {ids} current={slug} onSelect={open} keys={false} />
			</div>
		</header>
		<div class="min-h-0 flex-1 max-lg:overflow-y-auto lg:flex">
			<div class="h-[56svh] min-w-0 lg:h-auto lg:flex-1">
				<Stage
					bind:this={stage}
					{slug}
					{settings}
					{onkeydown}
					onplayed={(next) => (played = next)}
				/>
			</div>
			{#key slug}
				<aside
					aria-label="Inspector"
					class={[
						"relative border-border max-lg:border-t lg:w-80 lg:shrink-0 lg:overflow-y-auto lg:border-l lg:[scrollbar-width:thin]",
						settings.wide && "lg:hidden",
					]}
				>
					<Inspector {item} {verdicts} {played} onclear={() => stage?.clear()}>
						{#snippet verdict()}
							<Verdict
								bind:this={verdictPanel}
								{item}
								{verdicts}
								seen={settings.seen}
								onapprove={approve}
								onnext={() => advance(item.slug)}
							/>
						{/snippet}
					</Inspector>
				</aside>
			{/key}
		</div>
	{/if}
{/snippet}
