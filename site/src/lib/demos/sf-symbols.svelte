<script lang="ts">
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { sfSymbolExports, sfSymbols } from "@heyramzi/ui/icons/sf-symbols";
	import SfSymbol from "#lib/components/icons/sf-symbol.svelte";

	const stem = (name: string) => name.replace(/\.fill$/, "");

	// An outline and its fill share a stem, so they stay in one group whatever sorts between them.
	const families = [...Map.groupBy(Object.keys(sfSymbols), stem)]
		.sort(([a], [b]) => a.localeCompare(b))
		.map(([key, names]) => ({ key, names: names.sort((a, b) => a.length - b.length) }));
	const exported = Object.keys(sfSymbolExports).sort((a, b) => a.localeCompare(b));

	// The text is set at the symbol's own size, so a drift in the canvas shows as one outgrowing the other.
	const sizes = [
		{ px: 12, text: "text-xs" },
		{ px: 14, text: "text-sm" },
		{ px: 16, text: "text-base" },
		{ px: 20, text: "text-xl" },
		{ px: 24, text: "text-2xl" },
	];
</script>

<!-- A long name breaks after a dot, never inside a word. -->
{#snippet label(name: string)}
	<code class="min-w-0 font-mono text-xs">
		{#each name.split(".") as part, i (i)}
			{#if i}.<wbr />{/if}{part}
		{/each}
	</code>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader
			title="All symbols"
			count={Object.keys(sfSymbols).length}
			countLabel="symbols"
			description="Use these Apple symbols only on a page that draws one of our Mac or iPhone apps; the kit's own icons are Phosphor."
		/>
		<div class="-mb-3 gap-x-6 @md:columns-2 @2xl:columns-3">
			{#each families as { key, names } (key)}
				<ul class="break-inside-avoid">
					{#each names as name (name)}
						<li class="flex items-center gap-3 pb-3">
							<SfSymbol {name} class="size-5 shrink-0" />
							{@render label(name)}
						</li>
					{/each}
				</ul>
			{/each}
		</div>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="At size" />
		<ul class="flex flex-col gap-4">
			{#each sizes as { px, text } (px)}
				<li class="grid grid-cols-[3rem_minmax(0,1fr)] items-center">
					<span class="text-sm text-muted-foreground tabular-nums">{px}px</span>
					<span class={["flex items-center gap-[0.5em]", text]}>
						<SfSymbol name="trash" class="size-[1em] shrink-0" />Recently deleted
					</span>
				</li>
			{/each}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader
			title="At their own size"
			count={exported.length}
			countLabel="symbols"
			description="These keep Apple's own box and opacity instead of the shared square, and CutKit's video clips draw them."
		/>
		<ul class="grid gap-x-6 gap-y-3 @md:grid-cols-2 @2xl:grid-cols-3">
			{#each exported as name (name)}
				<li class="grid grid-cols-[2.25rem_minmax(0,1fr)] items-center gap-3">
					<SfSymbol {name} pt={20} class="justify-self-center" />
					{@render label(name)}
				</li>
			{/each}
		</ul>
	</section>
</div>
