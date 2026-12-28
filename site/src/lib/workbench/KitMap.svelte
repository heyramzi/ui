<script lang="ts">
	import { ArrowRight } from "phosphor-svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { StatusIcon } from "@heyramzi/ui/status";
	import { cn } from "@heyramzi/ui/lib/utils.js";
	import ItemLink, { type Relation } from "#lib/workbench/ItemLink.svelte";
	import {
		atlas,
		fileName,
		HALVES,
		itemBySlug,
		items,
		LAYER_TITLE,
		librariesOf,
		plural,
		ruleTitle,
		states,
		titleOf,
	} from "#lib/workbench/kit.js";
	import { LAYERS } from "#lib/workbench/types.js";
	import type { State, Verdicts } from "#lib/workbench/verdicts.svelte.js";

	// Every component in its layer. Pointing at one lights what it's built from and what uses it.
	let { verdicts, rule }: { verdicts: Verdicts; rule: string | undefined } = $props();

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
		} else if (rule) {
			for (const item of items)
				if (item.findings.some((f) => f.rule === rule)) out.set(item.slug, "hit");
		}
		return out;
	});

	const tally = $derived.by(() => {
		const counts: Record<State, number> = { unreviewed: 0, approved: 0, flagged: 0, changed: 0 };
		for (const item of items) counts[verdicts.stateOf(item)]++;
		return counts;
	});
	const reviewed = (own: typeof items) =>
		own.filter((item) => ["approved", "flagged"].includes(verdicts.stateOf(item))).length;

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
				<ItemLink
					{item}
					state={verdicts.stateOf(item)}
					relation={lit.get(item.slug)}
					dim={lit.size > 0 && !lit.has(item.slug)}
				/>
			</li>
		{/each}
	</ul>
{/snippet}

{#snippet band(title: string, facts: string[])}
	<header class="flex items-baseline gap-3 xl:block xl:pt-1.5">
		<h2 class="text-sm font-semibold">{title}</h2>
		{#each facts as fact (fact)}
			<p class="text-xs text-muted-foreground tabular-nums xl:mt-1">{fact}</p>
		{/each}
	</header>
{/snippet}

<div class="flex min-h-0 flex-1 flex-col">
	<div
		role="group"
		aria-label="Map"
		class="relative space-y-8 px-4 py-5 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:px-6"
		onpointerover={point}
		onpointerleave={leave}
		onfocusin={focus}
		onfocusout={leave}
	>
		{#each bands as { layer, own, breaks } (layer)}
			<section class="grid gap-x-4 gap-y-2 xl:grid-cols-[8rem_minmax(0,1fr)]">
				{@render band(LAYER_TITLE[layer], [
					`${reviewed(own)} of ${own.length} reviewed`,
					...(breaks ? [plural(breaks, "break")] : []),
				])}
				<div class="space-y-3">
					{#each HALVES as { key, title, holds } (key)}
						{const half = own.filter(holds)}
						{#if half.length}
							<div>
								<div class="pb-1.5">
									<SectionHeader {title} count={half.length} countLabel="components" level={3} />
								</div>
								{const libraries = key === "ours" ? librariesOf(half) : []}
								{#if libraries.length > 1}
									<div class="space-y-2">
										{#each libraries as { title: library, parts } (library)}
											<div>
												<h4 class="pb-1 text-xs font-medium tabular-nums">
													{library}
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

	<!-- One strip for both: the states at rest, the relations while something is pointed at. -->
	<footer
		class="sticky bottom-0 flex h-10 shrink-0 items-center gap-5 overflow-hidden border-t border-border bg-card px-4 text-xs whitespace-nowrap max-lg:gap-3 max-lg:overflow-x-auto max-lg:[scrollbar-width:none] lg:px-6"
	>
		{#if links}
			<strong class="shrink-0 font-semibold">{links.title}</strong>
			{@render relatives("Built from", links.uses, "bg-info/16 inset-ring inset-ring-info")}
			{@render relatives(
				"Used by",
				links.usedBy,
				"bg-foreground/8 inset-ring inset-ring-foreground/60",
			)}
		{:else if rule}
			<strong class="shrink-0 font-semibold">{ruleTitle(rule)}</strong>
			<span class="truncate text-muted-foreground">
				{plural(lit.size, "component")}
			</span>
		{:else}
			{#each states.ids as id (id)}
				<span class="flex items-center gap-1.5 text-muted-foreground">
					<StatusIcon statuses={states} status={id} size={12} animate={false} />
					{states.label(id)}
					<span class="font-medium text-foreground tabular-nums">{tally[id]}</span>
				</span>
			{/each}
		{/if}
	</footer>
</div>
