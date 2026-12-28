<script lang="ts">
	import { onMount, tick, type Snippet } from "svelte";
	import { browser } from "$app/env";
	import { goto } from "$app/navigation";
	import { page } from "$app/state";
	import { ListMagnifyingGlass, SidebarSimple } from "phosphor-svelte";
	import { EmptyState, PrevNext, stepTo } from "@heyramzi/ui/components/list-page";
	import { AnimatedTabs } from "@heyramzi/ui/components/segmented";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import * as Sheet from "@heyramzi/ui/shadcn/sheet";
	import { Switch } from "@heyramzi/ui/shadcn/switch";
	import * as Tabs from "@heyramzi/ui/shadcn/tabs";
	import { examplesOf } from "#lib/examples/index.js";
	import CodeSheet from "#lib/playground/CodeSheet.svelte";
	import Controls from "#lib/playground/Controls.svelte";
	import { keepInUrl } from "#lib/playground/link.svelte.js";
	import { openPlayground } from "#lib/playground/open.js";
	import { hasPlay } from "#lib/playground/play.js";
	import type { Playground } from "#lib/playground/playground.svelte.js";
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
	import { StageSettings, type Panel } from "#lib/workbench/stage.svelte.js";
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

	// ========================= THE LIVE PART

	const playable = $derived(slug !== undefined && hasPlay(slug));
	let opened = $state.raw<Playground | null>(null);
	// The last one opened stays until the next is ready, so it's held to the slug on screen.
	const playground = $derived(opened?.slug === slug ? (opened ?? undefined) : undefined);
	$effect(() => {
		if (!slug || !hasPlay(slug)) return;
		let current = true;
		void openPlayground(slug, new URLSearchParams(location.search)).then((next) => {
			if (current) opened = next;
		});
		return () => {
			current = false;
		};
	});
	keepInUrl(() => playground);

	/** Every example at once is the demo page, which no control drives. */
	const live = $derived(playable && !settings.examples);

	const PANELS = [
		{ value: "design", label: "Design" },
		{ value: "review", label: "Review" },
	] as const;
	// Each part opens on the tab in use, or on Review when it has no controls.
	let tab = $derived.by((): Panel => {
		void slug;
		return live ? settings.panel : "review";
	});
	function pickTab(next: Panel) {
		if (playable) {
			if (next === "design") settings.examples = false;
			settings.panel = next;
		}
		tab = next;
	}

	// The map: a rule held lit, and the one under the pointer, which wins.
	let rule = $state<string>();
	let hovered = $state<string>();

	let played = $state.raw<Played[]>([]);
	let judged = $state<string>();
	let spoken = $state("");
	let listOpen = $state(false);
	let codeOpen = $state(false);
	let stage = $state<Stage>();
	let verdictPanel = $state<Verdict>();

	const wideLabel = $derived(settings.wide ? "Show the panels" : "Hide the panels");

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

	async function flag() {
		if (!item) return;
		settings.wide = false;
		judged = item.slug;
		pickTab("review");
		await tick();
		verdictPanel?.flag();
	}

	const PANE = "min-h-0 flex-1 lg:overflow-y-auto lg:[scrollbar-width:thin]";

	const SHORTCUTS: Record<string, () => void> = {
		j: () => step(1),
		k: () => step(-1),
		a: approve,
		f: flag,
		r: settings.replay,
	};
	function onkeydown(event: KeyboardEvent) {
		if (listOpen || codeOpen || event.repeat) return;
		const run = SHORTCUTS[shortcutOf(event) ?? ""];
		if (!run) return;
		event.preventDefault();
		run();
	}
</script>

<svelte:head>
	<title>{item ? `${titleOf(item.slug)} | Workbench` : "Workbench | heyramzi/ui"}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<svelte:window {onkeydown} />

<p class="sr-only" role="status">{spoken}</p>

{#snippet panel(content: Snippet)}
	<div
		class={[
			"flex min-w-0 flex-col bg-card lg:m-2 lg:min-h-0 lg:overflow-hidden lg:rounded-3xl lg:shadow-card",
			!settings.wide && "lg:ml-0",
		]}
	>
		{@render content()}
	</div>
{/snippet}

{#if browser}
	<div
		class={[
			"min-h-dvh lg:grid lg:h-dvh lg:grid-rows-[minmax(0,1fr)]",
			settings.wide && item ? "lg:grid-cols-[minmax(0,1fr)]" : "lg:grid-cols-[17rem_minmax(0,1fr)]",
		]}
	>
		{#if item && slug}
			<aside class={["min-h-0 max-lg:hidden", settings.wide && "lg:hidden"]}>
				<Rail {verdicts} {queue} current={slug} {judged} />
			</aside>
			{@render panel(review)}
		{:else}
			<aside class="flex min-h-0 flex-col">
				<Brand />
				<Overview
					{verdicts}
					next={queue.left[0]}
					left={queue.left.length}
					bind:rule
					onhover={(id) => (hovered = id)}
				/>
			</aside>
			{@render panel(slug ? missing : map)}
		{/if}
	</div>
{/if}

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
		<header class="flex min-h-13 items-center gap-x-3 border-b border-border px-2 lg:pr-3 lg:pl-5">
			<Sheet.Root bind:open={listOpen}>
				<Sheet.Trigger>
					{#snippet child({ props })}
						<Button {...props} variant="ghost" icon class="lg:hidden" aria-label="Components">
							<SidebarSimple aria-hidden="true" />
						</Button>
					{/snippet}
				</Sheet.Trigger>
				<Sheet.Content side="left" class="gap-0 bg-background" showCloseButton={false}>
					<Sheet.Title class="sr-only">Components</Sheet.Title>
					<Rail {verdicts} {queue} current={slug} {judged} onnavigate={() => (listOpen = false)} />
				</Sheet.Content>
			</Sheet.Root>
			<div class="flex min-w-0 flex-1 items-baseline gap-2 py-2">
				<h1 class="truncate text-lg font-semibold tracking-tight">{titleOf(slug)}</h1>
				<span class="text-xs text-muted-foreground max-sm:hidden">
					{LAYER_TITLE[item.layer].slice(0, -1)}
					{isOurs(item) ? "made by us" : "from shadcn"}<span class="max-2xl:hidden">
						: {LAYER_MEANS[item.layer]}
					</span>
				</span>
			</div>
			{#if examplesOf(slug).length}
				<label
					class="flex shrink-0 items-center gap-2 text-xs font-medium whitespace-nowrap text-muted-foreground any-pointer-coarse:h-11"
				>
					<Switch size="sm" bind:checked={settings.examples} />
					All examples
				</label>
			{/if}
			<Button
				variant="ghost"
				size="sm"
				icon
				class="text-muted-foreground max-lg:hidden"
				aria-label={wideLabel}
				title={wideLabel}
				onclick={() => (settings.wide = !settings.wide)}
			>
				<SidebarSimple aria-hidden="true" weight={settings.wide ? "regular" : "fill"} />
			</Button>
			<div class="lg:border-l lg:border-border lg:pl-3">
				<PrevNext {ids} current={slug} onSelect={open} keys={false} />
			</div>
		</header>
		<div class="lg:flex lg:min-h-0 lg:flex-1">
			<!-- On a phone the stage stays up while the controls scroll under it. -->
			<div class="h-[50svh] min-w-0 max-lg:sticky max-lg:top-0 max-lg:z-20 lg:h-auto lg:flex-1">
				<Stage
					bind:this={stage}
					{slug}
					{settings}
					{live}
					playground={live ? playground : undefined}
					{onkeydown}
					onplayed={(next) => (played = next)}
				/>
			</div>
			<aside
				aria-label="Inspector"
				class={[
					"relative flex flex-col border-border max-lg:border-t lg:w-88 lg:shrink-0 lg:border-l",
					settings.wide && "lg:hidden",
				]}
			>
				<AnimatedTabs
					tabs={PANELS}
					bind:value={() => tab, pickTab}
					block
					ariaLabel="Panel"
					class="min-h-0 flex-1 gap-0"
					listWrapperClass="shrink-0 px-4 pt-4 pb-1"
				>
					{#key slug}
						<Tabs.Content value="design" class={PANE}>
							<div class="p-4 pb-8">
								{#if playground}
									<Controls {playground} />
								{:else if !playable}
									<p class="text-(length:--text-control) text-muted-foreground">
										No controls yet. The stage shows its demo.
									</p>
								{/if}
							</div>
						</Tabs.Content>
						<Tabs.Content value="review" class={PANE}>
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
						</Tabs.Content>
					{/key}
				</AnimatedTabs>
				<!-- Review has its own two buttons, so these stay with the controls. -->
				{#if playground && tab === "design"}
					<footer
						class="shrink-0 border-t border-border bg-card p-4 max-lg:sticky max-lg:bottom-0 max-lg:z-20 max-lg:py-3"
					>
						<CodeSheet {playground} bind:open={codeOpen} />
					</footer>
				{/if}
			</aside>
		</div>
	{/if}
{/snippet}
