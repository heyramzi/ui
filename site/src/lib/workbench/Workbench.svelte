<script lang="ts">
	import { browser } from "$app/env";
	import { goto } from "$app/navigation";
	import { page } from "$app/state";
	import { ListMagnifyingGlass, SidebarSimple } from "phosphor-svelte";
	import { EmptyState, PrevNext, stepTo } from "@heyramzi/ui/components/list-page";
	import { AnimatedTabs } from "@heyramzi/ui/components/segmented";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { Separator } from "@heyramzi/ui/shadcn/separator";
	import * as Sidebar from "@heyramzi/ui/shadcn/sidebar";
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
		componentUrl,
		isOurs,
		itemBySlug,
		LAYER_MEANS,
		LAYER_TITLE,
		titleOf,
	} from "#lib/workbench/kit.js";
	import KitMap from "#lib/workbench/KitMap.svelte";
	import LayerIcon from "#lib/workbench/LayerIcon.svelte";
	import { Queue } from "#lib/workbench/queue.svelte.js";
	import Rail from "#lib/workbench/Rail.svelte";
	import type { Played } from "#lib/workbench/recorder.js";
	import Stage from "#lib/workbench/Stage.svelte";
	import { StageSettings, type Panel } from "#lib/workbench/stage.svelte.js";

	// The query names the component. Only the browser reads it, so the server draws no
	// screen and the browser never flashes the map on the way to a component.
	const slug = $derived(browser ? (page.url.searchParams.get("c") ?? undefined) : undefined);
	const item = $derived(slug ? itemBySlug(slug) : undefined);

	// `&usage=unused` in a link opens the list on what no app uses.
	const unused = browser && page.url.searchParams.get("usage") === "unused";
	const queue = new Queue(unused);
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
		{ value: "details", label: "Details" },
	] as const;
	// Each part opens on the tab in use, or on Details when it has no controls.
	let tab = $derived.by((): Panel => {
		void slug;
		return live ? settings.panel : "details";
	});
	function pickTab(next: Panel) {
		if (playable) {
			if (next === "design") settings.examples = false;
			settings.panel = next;
		}
		tab = next;
	}

	/** The rule held lit on the map. It stays held through a visit to a component. */
	let rule = $state<string>();

	let played = $state.raw<Played[]>([]);
	let codeOpen = $state(false);
	let stage = $state<Stage>();

	// ========================= THE TWO SIDES

	/**
	 * Focus follows a side's icon between the side and the page's header. A side sliding in is
	 * invisible on its first frame, so this asks again.
	 */
	function focusOn(selector: string, frames = 5) {
		requestAnimationFrame(() => {
			const icon = document.querySelector<HTMLElement>(selector);
			icon?.focus({ preventScroll: true });
			if (document.activeElement !== icon && frames > 1) focusOn(selector, frames - 1);
		});
	}
	function showList(open: boolean) {
		settings.list.open = open;
		focusOn(`${open ? "[data-slot=sidebar]" : "#content"} [data-sidebar=trigger]`);
	}
	function showInspector(open: boolean) {
		settings.inspector.open = open;
		focusOn(`${open ? "#inspector" : "#content header"} [aria-controls=inspector]`);
	}

	/**
	 * Each header has the list's icon for the phone and hides it from `lg`. This shows it there too,
	 * while the list is hidden.
	 */
	const LIST_ICON =
		"lg:**:data-[sidebar=trigger]:-ml-2 lg:**:data-[sidebar=trigger]:inline-flex lg:**:data-[sidebar=trigger]:text-muted-foreground";

	const ids = $derived(queue.walk(slug));

	const open = (next: string | null | undefined) =>
		goto(next ? componentUrl(next) : "/workbench", { reset: false });

	function step(by: 1 | -1) {
		// The map stands before the first one.
		const next = slug ? stepTo(ids, slug, by) : by === 1 && ids[0];
		if (next) void open(next);
	}

	const PANE = "min-h-0 flex-1 lg:overflow-y-auto lg:[scrollbar-width:thin]";

	const SHORTCUTS: Record<string, () => void> = {
		j: () => step(1),
		k: () => step(-1),
		r: settings.replay,
	};
	function onkeydown(event: KeyboardEvent) {
		if (codeOpen || event.repeat) return;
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

{#if browser}
	<!-- Not `persist`: every app on localhost reads the same sidebar cookie. -->
	<Sidebar.Provider
		persist={false}
		bind:open={() => settings.list.open, showList}
		style="--sidebar-width: 17rem"
	>
		<Rail {queue} current={slug} />
		<Sidebar.Inset
			id="content"
			tabindex={-1}
			class={["min-w-0 bg-card outline-none lg:overflow-hidden", !settings.list.open && LIST_ICON]}
		>
			{#if item}
				{@render component()}
			{:else if slug}
				{@render missing()}
			{:else}
				<KitMap bind:rule />
			{/if}
		</Sidebar.Inset>
	</Sidebar.Provider>
{/if}

{#snippet missing()}
	<EmptyState
		icon={ListMagnifyingGlass}
		title="No component is called {slug}"
		actionLabel="Open the map"
		actionHref="/workbench"
		class="min-h-80"
	/>
{/snippet}

{#snippet inspectorIcon()}
	{const open = $derived(settings.inspector.open)}
	<!-- Open is the side's resting state, so only a hover fills the button, as on the list's. -->
	<Button
		variant="ghost"
		size="sm"
		icon
		class="text-muted-foreground not-hover:aria-expanded:bg-transparent max-lg:hidden"
		aria-label="Inspector"
		aria-controls="inspector"
		aria-expanded={open}
		title={open ? "Hide the inspector" : "Show the inspector"}
		onclick={() => showInspector(!open)}
	>
		<SidebarSimple aria-hidden="true" size={16} class="-scale-x-100" />
	</Button>
{/snippet}

{#snippet component()}
	{#if item && slug}
		<header class="flex min-h-13 items-center gap-x-3 border-b border-border px-2 lg:pr-3 lg:pl-5">
			<Sidebar.Trigger class="lg:hidden" aria-label="Components" />
			<div class="flex min-w-0 flex-1 items-baseline gap-2 py-2">
				<h1 class="truncate text-lg font-semibold tracking-tight">{titleOf(slug)}</h1>
				<span
					class="flex items-center gap-1.5 self-center text-xs text-muted-foreground max-sm:hidden"
				>
					<LayerIcon layer={item.layer} />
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
			<Separator orientation="vertical" class="h-5 max-lg:hidden" />
			<PrevNext {ids} current={slug} onSelect={open} keys={false} />
			{#if !settings.inspector.open}
				{@render inspectorIcon()}
			{/if}
		</header>
		<div class="min-h-0 flex-1 max-lg:overflow-y-auto lg:flex">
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
				id="inspector"
				aria-label="Inspector"
				class={[
					"relative lg:shrink-0 lg:overflow-hidden lg:duration-(--duration-fast) lg:ease-smooth-out",
					settings.inspector.open
						? "lg:w-88 lg:transition-[width]"
						: "lg:invisible lg:w-0 lg:transition-[width,visibility]",
				]}
			>
				<!-- It keeps its width while the side closes over it, so nothing in it reflows. -->
				<div class="flex flex-col border-border max-lg:border-t lg:h-full lg:w-88 lg:border-l">
					<AnimatedTabs
						tabs={PANELS}
						bind:value={() => tab, pickTab}
						block
						ariaLabel="Panel"
						class="min-h-0 flex-1 gap-0"
						listWrapperClass="shrink-0 px-4 pt-4 pb-1 *:first:shrink lg:gap-2 lg:pr-3"
					>
						{#snippet toolbar()}
							{@render inspectorIcon()}
						{/snippet}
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
							<Tabs.Content value="details" class={PANE}>
								<Inspector {item} {played} onclear={() => stage?.clear()} />
							</Tabs.Content>
						{/key}
					</AnimatedTabs>
					<!-- The code says what the controls set, so it stays with them. -->
					{#if playground && tab === "design"}
						<footer
							class="shrink-0 border-t border-border bg-card p-4 max-lg:sticky max-lg:bottom-0 max-lg:z-20 max-lg:py-3"
						>
							<CodeSheet {playground} bind:open={codeOpen} />
						</footer>
					{/if}
				</div>
			</aside>
		</div>
	{/if}
{/snippet}
