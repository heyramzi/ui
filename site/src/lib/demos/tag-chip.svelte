<script lang="ts">
	import type { Snippet } from "svelte";
	import { FolderSimple, Plus } from "phosphor-svelte";
	import { TagChip } from "@heyramzi/ui/components/chip";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Button } from "@heyramzi/ui/shadcn/button";

	const ALL = ["Onboarding", "Invoices", "Retainer", "Website"];
	const TOOLS = ["Airtable", "Docusign", "Make", "QuickBooks", "SharePoint", "Supabase", "Zapier"];
	const LONG = "Waiting for the signed contract from the client";

	let tags = $state(ALL.slice(0, 3));
	let addButton = $state<HTMLElement | null>(null);
	const next = $derived(ALL.find((tag) => !tags.includes(tag)));

	function remove(tag: string) {
		tags = tags.filter((one) => one !== tag);
		// The last chip has no neighbour to hand the keyboard to.
		if (!tags.length) addButton?.focus();
	}
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid items-center gap-x-8 gap-y-3 @2xl:grid-cols-[20rem_minmax(0,1fr)]">
		<div class="w-full max-w-80 min-w-0">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet word()}
	<TagChip>Retainer</TagChip>
{/snippet}

{#snippet withIcon()}
	<TagChip>
		{#snippet icon()}<FolderSimple aria-hidden="true" weight="bold" />{/snippet}
		Brightwell Studio
	</TagChip>
{/snippet}

{#snippet withDot()}
	<div class="flex flex-wrap items-center gap-1.5">
		<TagChip>
			{#snippet icon()}<span class="size-1.5 shrink-0 rounded-full bg-cat-blue"></span>{/snippet}
			Design
		</TagChip>
		<TagChip>
			{#snippet icon()}<span class="size-1.5 shrink-0 rounded-full bg-cat-orange"></span>{/snippet}
			Copy
		</TagChip>
	</div>
{/snippet}

{#snippet link()}
	<a
		href="#tag-chip-kinds"
		class="inline-flex rounded-sm outline-hidden focus-visible:shadow-(--ring-focus)"
	>
		<TagChip class="hover:bg-muted">
			{#snippet icon()}<FolderSimple aria-hidden="true" weight="bold" />{/snippet}
			Spring campaign
		</TagChip>
	</a>
{/snippet}

{#snippet removable()}
	<div class="flex flex-wrap items-center gap-1.5 any-pointer-coarse:gap-3">
		{#each tags as tag (tag)}
			<TagChip removeLabel="Remove {tag}" onRemove={() => remove(tag)}>{tag}</TagChip>
		{/each}
		<Button
			bind:ref={addButton}
			variant="ghost"
			size="sm"
			icon
			aria-label={next ? `Add ${next}` : "Every tag is added"}
			aria-disabled={!next || undefined}
			onclick={() => next && (tags = [...tags, next])}
		>
			<Plus aria-hidden="true" />
		</Button>
	</div>
{/snippet}

{#snippet long()}
	<TagChip class="max-w-56" title={LONG}>{LONG}</TagChip>
{/snippet}

{#snippet many()}
	<div class="flex flex-wrap items-center gap-1.5">
		{#each TOOLS as tool (tool)}<TagChip>{tool}</TagChip>{/each}
	</div>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section id="tag-chip-kinds" class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(word, "A word", "It names a thing. For a state, use a status badge.")}
			{@render row(withIcon, "With an icon", "The icon says what kind of thing it is.")}
			{@render row(withDot, "With a dot", "The dot is the tag's own colour.")}
			{@render row(link, "In a link", "A click opens the thing it names.")}
			{@render row(removable, "To remove", "The cross takes it off and the others close the gap.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(long, "Too long", "The end is cut. Hover it to read the whole tag.")}
			{@render row(many, "Many", "They wrap onto the next line.")}
		</ul>
	</section>
</div>
