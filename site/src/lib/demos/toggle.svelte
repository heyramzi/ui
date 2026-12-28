<script lang="ts">
	import type { Snippet } from "svelte";
	import { BookmarkSimple, PushPin, TextB } from "phosphor-svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Toggle } from "@heyramzi/ui/shadcn/toggle";

	let bold = $state(true);
	let saved = $state(false);
	let pinned = $state(false);
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid grid-cols-[9rem_minmax(0,1fr)] items-center gap-x-3 @lg:gap-x-6">
		<div class="flex items-center gap-2">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet glyph()}
	<Toggle aria-label="Bold" bind:pressed={bold}><TextB aria-hidden="true" /></Toggle>
{/snippet}

{#snippet words()}
	<Toggle bind:pressed={pinned}>
		<PushPin aria-hidden="true" weight={pinned ? "fill" : "regular"} />Pin
	</Toggle>
{/snippet}

{#snippet outline()}
	<Toggle variant="outline" bind:pressed={saved}>
		<BookmarkSimple aria-hidden="true" weight={saved ? "fill" : "regular"} />Bookmark
	</Toggle>
{/snippet}

{#snippet sizes()}
	<Toggle size="sm" variant="outline" aria-label="Bold, small"><TextB aria-hidden="true" /></Toggle>
	<Toggle variant="outline" aria-label="Bold, default"><TextB aria-hidden="true" /></Toggle>
	<Toggle size="lg" variant="outline" aria-label="Bold, large"><TextB aria-hidden="true" /></Toggle>
{/snippet}

{#snippet off()}
	<Toggle aria-label="Off"><TextB aria-hidden="true" /></Toggle>
	<Toggle variant="outline" aria-label="Off, outline"><TextB aria-hidden="true" /></Toggle>
{/snippet}

{#snippet on()}
	<Toggle pressed aria-label="On"><TextB aria-hidden="true" /></Toggle>
	<Toggle pressed variant="outline" aria-label="On, outline"><TextB aria-hidden="true" /></Toggle>
{/snippet}

{#snippet disabled()}
	<Toggle disabled variant="outline" aria-label="Off and disabled">
		<TextB aria-hidden="true" />
	</Toggle>
	<Toggle disabled pressed variant="outline" aria-label="On and disabled">
		<TextB aria-hidden="true" />
	</Toggle>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-5">
			{@render row(glyph, "Icon", "It turns one thing on or off, like bold in a toolbar.")}
			{@render row(words, "With words", "The icon fills when it's on.")}
			{@render row(outline, "Outline", "It stands alone, away from a toolbar.")}
			{@render row(sizes, "Sizes", "They stand 28, 32 and 36px tall, like Button.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-5">
			{@render row(off, "Off", "Hover it and the fill shows up.")}
			{@render row(on, "On", "The fill stays. Hover it and the fill gets stronger.")}
			{@render row(disabled, "Disabled", "Both fade, and you can still tell which one is on.")}
		</ul>
	</section>
</div>
