<script lang="ts">
	import { ArrowRight } from "phosphor-svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { TONE_TEXT } from "@heyramzi/ui/lib/tone.js";
	import * as Sidebar from "@heyramzi/ui/shadcn/sidebar";
	import * as ToggleGroup from "@heyramzi/ui/shadcn/toggle-group";
	import { cn } from "@heyramzi/ui/lib/utils.js";
	import ItemLink, { type Relation } from "#lib/workbench/ItemLink.svelte";
	import {
		atlas,
		familiesOf,
		fileName,
		HALVES,
		itemBySlug,
		items,
		LAYER_TITLE,
		plural,
		ruleTitle,
		SEVERITIES,
		SEVERITY,
		titleOf,
	} from "#lib/workbench/kit.js";
	import LayerIcon from "#lib/workbench/LayerIcon.svelte";
	import { LAYERS, type Layer } from "#lib/workbench/types.js";

	// Every component in its layer. Pointing at one lights what it's built from and what uses it,
	// and a rule lights the ones that break it.
	let {
		rule = $bindable(),
	}: {
		/** The rule held lit. */
		rule: string | undefined;
	} = $props();

	/** Each rule broken somewhere and its count, worst severity first. */
	const rules = SEVERITIES.flatMap((severity) => {
		const counts = new Map<string, number>();
		for (const finding of items.flatMap((item) => item.findings))
			if (finding.severity === severity)
				counts.set(finding.rule, (counts.get(finding.rule) ?? 0) + 1);
		return [...counts]
			.toSorted(([, a], [, b]) => b - a)
			.map(([id, count]) => ({ id, count, severity }));
	});
	const total = rules.reduce((sum, { count }) => sum + count, 0);

	let hovered = $state<string>();
	/** The rule under the pointer wins over the one held. */
	const shown = $derived(hovered ?? rule);

	/** The kit in three counts, for the strip at rest. */
	const totals = [
		...HALVES.map(({ title, holds }) => ({ title, count: items.filter(holds).length })),
		{ title: "Unlisted", count: atlas.unlisted.length },
	];

	const bands = LAYERS.map((layer) => {
		const own = items.filter((item) => item.layer === layer);
		return { layer, own, breaks: own.reduce((sum, item) => sum + item.findings.length, 0) };
	});
	const nameOf = (file: string) => fileName(file).replace(".svelte", "");

	// An unlisted part names its users by file, so each file leads back to its component.
	const owner = new Map(items.flatMap((item) => item.files.map((file) => [file, item.slug])));
	const keyOf = (file: string) => owner.get(file) ?? file;

	type Links = { title: string; uses: string[]; usedBy: string[] };
	function linksOf(key: string): Links {
		const uses = atlas.unlisted.filter((u) => u.usedBy.map(keyOf).includes(key)).map((u) => u.file);
		const item = itemBySlug(key);
		if (item) return { title: titleOf(key), uses: [...item.uses, ...uses], usedBy: item.usedBy };
		const usedBy = atlas.unlisted.find((u) => u.file === key)?.usedBy.map(keyOf) ?? [];
		return { title: nameOf(key), uses, usedBy };
	}
	const titleOfKey = (key: string) => (itemBySlug(key) ? titleOf(key) : nameOf(key));

	let pointed = $state<string>();
	const links = $derived(pointed ? linksOf(pointed) : undefined);

	const lit = $derived.by((): Map<string, Relation> => {
		const out = new Map<string, Relation>();
		if (pointed && links) {
			for (const key of links.usedBy) out.set(key, "usedBy");
			for (const key of links.uses) out.set(key, "uses");
			// Alone, it has nothing to light, and the rest stays readable.
			if (out.size) out.set(pointed, "self");
		} else if (shown) {
			for (const item of items)
				if (item.findings.some((f) => f.rule === shown)) out.set(item.slug, "hit");
		}
		return out;
	});

	// A pointer crossing the map on its way somewhere else lights nothing.
	const INTENT_MS = 80;
	let wait: ReturnType<typeof setTimeout> | undefined;
	const keyAt = (event: Event) =>
		(event.target as Element).closest<HTMLElement>("[data-slug]")?.dataset.slug;

	function point(event: PointerEvent) {
		if (event.pointerType === "touch") return;
		const key = keyAt(event);
		clearTimeout(wait);
		if (!key) return;
		if (pointed) pointed = key;
		else wait = setTimeout(() => (pointed = key), INTENT_MS);
	}
	function leave() {
		clearTimeout(wait);
		pointed = undefined;
	}
	function focus(event: FocusEvent) {
		const key = keyAt(event);
		if (key && (event.target as Element).matches(":focus-visible")) pointed = key;
	}

	const GRID = "grid grid-cols-[repeat(auto-fill,minmax(9.75rem,1fr))] gap-1";
	const PART =
		"flex h-8 min-w-0 items-center gap-1.5 rounded-md border border-dashed border-border px-2 text-(length:--text-control) text-muted-foreground transition-[opacity,background-color] duration-quick ease-smooth-out any-pointer-coarse:h-11 motion-reduce:transition-none";
</script>

{#snippet tiles(parts: typeof items)}
	<ul class={GRID}>
		{#each parts as item (item.slug)}
			<li class="min-w-0">
				<ItemLink {item} relation={lit.get(item.slug)} dim={lit.size > 0 && !lit.has(item.slug)} />
			</li>
		{/each}
	</ul>
{/snippet}

{#snippet band(title: string, facts: string[], layer?: Layer)}
	<header class="flex items-baseline gap-3 xl:block xl:pt-1.5">
		<h2 class="flex items-center gap-1.5 text-sm font-semibold">
			{#if layer}<LayerIcon {layer} />{/if}{title}
		</h2>
		{#each facts as fact (fact)}
			<p class="text-xs text-muted-foreground tabular-nums xl:mt-1">{fact}</p>
		{/each}
	</header>
{/snippet}

<div class="flex min-h-0 flex-1 flex-col">
	<!-- On a phone the rules take a line of their own, which scrolls sideways. -->
	<header
		class="flex min-h-13 shrink-0 flex-wrap items-center gap-x-3 border-b border-border px-2 lg:px-5"
	>
		<Sidebar.Trigger class="lg:hidden" aria-label="Components" />
		<div class="flex shrink-0 items-baseline gap-2 py-2">
			<h1 class="text-lg font-semibold tracking-tight">Map</h1>
			{#if total}
				<span class="text-xs text-muted-foreground tabular-nums">
					{plural(total, "rule break")}
				</span>
			{/if}
		</div>
		{#if total}
			<ToggleGroup.Root
				type="single"
				size="sm"
				spacing={0.5}
				aria-label="Light what breaks a rule"
				class="scroll-fade-x no-scrollbar min-w-0 overflow-x-auto py-1 max-lg:w-full max-lg:pb-2"
				bind:value={() => rule ?? "", (next) => (rule = next || undefined)}
			>
				{#each rules as { id, count, severity } (id)}
					<ToggleGroup.Item
						value={id}
						title="{SEVERITY[severity].title} severity"
						class="shrink-0 px-2 text-muted-foreground"
						onpointerenter={(event: PointerEvent) => {
							if (event.pointerType !== "touch") hovered = id;
						}}
						onpointerleave={() => (hovered = undefined)}
						onfocus={(event: FocusEvent) => {
							if ((event.target as Element).matches(":focus-visible")) hovered = id;
						}}
						onblur={() => (hovered = undefined)}
					>
						{ruleTitle(id)}
						<span class={["text-xs tabular-nums", TONE_TEXT[SEVERITY[severity].tone]]}>
							{count}<span class="sr-only">{count === 1 ? " break" : " breaks"}</span>
						</span>
					</ToggleGroup.Item>
				{/each}
			</ToggleGroup.Root>
		{/if}
	</header>
	<div
		role="group"
		aria-label="Map"
		class="relative min-h-0 flex-1 space-y-8 overflow-y-auto px-4 py-5 lg:px-5"
		onpointerover={point}
		onpointerleave={leave}
		onfocusin={focus}
		onfocusout={leave}
	>
		{#each bands as { layer, own, breaks } (layer)}
			<section class="grid gap-x-4 gap-y-2 xl:grid-cols-[8rem_minmax(0,1fr)]">
				{@render band(
					LAYER_TITLE[layer],
					[plural(own.length, "component"), ...(breaks ? [plural(breaks, "break")] : [])],
					layer,
				)}
				<div class="space-y-3">
					{#each HALVES as { key, title, holds } (key)}
						{const half = own.filter(holds)}
						{#if half.length}
							<div>
								<div class="pb-1.5">
									<SectionHeader {title} count={half.length} countLabel="components" level={3} />
								</div>
								{const families = key === "ours" ? familiesOf(half) : []}
								{#if families.length > 1}
									<div class="space-y-2">
										{#each families as { title: family, parts } (family)}
											<div>
												<h4 class="pb-1 text-xs font-medium tabular-nums">
													{family}
													<span class="font-normal text-muted-foreground">{parts.length}</span>
												</h4>
												{@render tiles(parts)}
											</div>
										{/each}
									</div>
								{:else}
									{@render tiles(half)}
								{/if}
							</div>
						{/if}
					{/each}
				</div>
			</section>
		{/each}

		<section class="grid gap-x-4 gap-y-2 xl:grid-cols-[8rem_minmax(0,1fr)]">
			{@render band("Unlisted", [
				plural(atlas.unlisted.length, "part"),
				`${atlas.unlisted.filter((part) => !part.page).length} on no page`,
			])}
			<ul class={GRID}>
				{#each atlas.unlisted as { file, page } (file)}
					{const relation = $derived(lit.get(file))}
					{const look = $derived(
						cn(
							PART,
							relation === "self" && "border-solid border-foreground bg-foreground text-background",
							relation === "uses" && "border-solid border-info bg-info/16 text-foreground",
							relation === "usedBy" &&
								"border-solid border-foreground/60 bg-foreground/8 text-foreground",
							lit.size > 0 && !relation && "opacity-30",
						),
					)}
					<li class="min-w-0">
						{#if page}
							<a
								href={page}
								data-slug={file}
								title={file}
								class={cn(
									look,
									"outline-none focus-visible:shadow-(--ring-focus)",
									!relation && "hover:bg-foreground/4 hover:text-foreground",
								)}
							>
								<span class="min-w-0 flex-1 truncate">{nameOf(file)}</span>
								<ArrowRight aria-hidden="true" class="size-3 shrink-0" weight="bold" />
							</a>
						{:else}
							<span data-slug={file} title={file} class={look}>
								<span class="truncate">{nameOf(file)}</span>
							</span>
						{/if}
					</li>
				{/each}
			</ul>
		</section>
	</div>

	{#snippet relatives(label: string, keys: string[], swatch: string)}
		{#if keys.length}
			<span class="flex min-w-0 items-center gap-1.5">
				<span class="size-4 shrink-0 rounded-sm {swatch}" aria-hidden="true"></span>
				<span class="shrink-0 text-muted-foreground tabular-nums">{label} {keys.length}</span>
				<span class="truncate">{keys.map(titleOfKey).join(", ")}</span>
			</span>
		{/if}
	{/snippet}

	<!-- One strip for both: the counts at rest, the relations while something is pointed at. -->
	<footer
		class="flex h-10 shrink-0 items-center gap-5 overflow-hidden border-t border-border bg-card px-4 text-xs whitespace-nowrap max-lg:gap-3 max-lg:overflow-x-auto max-lg:[scrollbar-width:none] lg:px-5"
	>
		{#if links}
			<strong class="shrink-0 font-semibold">{links.title}</strong>
			{@render relatives("Built from", links.uses, "bg-info/16 inset-ring inset-ring-info")}
			{@render relatives(
				"Used by",
				links.usedBy,
				"bg-foreground/8 inset-ring inset-ring-foreground/60",
			)}
		{:else if shown}
			<strong class="shrink-0 font-semibold">{ruleTitle(shown)}</strong>
			<span class="truncate text-muted-foreground">
				{plural(lit.size, "component")}
			</span>
		{:else}
			{#each totals as { title, count } (title)}
				<span class="flex items-center gap-1.5 text-muted-foreground">
					{title}
					<span class="font-medium text-foreground tabular-nums">{count}</span>
				</span>
			{/each}
		{/if}
	</footer>
</div>
