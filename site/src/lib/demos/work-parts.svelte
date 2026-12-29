<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import {
		GroupHead,
		PropertyRow,
		WorkCard,
		WorkWell,
		workLooks,
	} from "@heyramzi/ui/components/work-parts";
	import * as Avatar from "@heyramzi/ui/shadcn/avatar";
	import { CalendarBlank, Flag, User } from "phosphor-svelte";

	let cards = $state(["Send the signed contract to the client", "Record the demo video"]);
	const longName = "Maria-Fernanda Vandenbroucke-Oyelaran";
</script>

{#snippet head()}
	<GroupHead
		label="In progress"
		hue="var(--color-info)"
		count={cards.length}
		addLabel="Add a card"
		onAdd={() => (cards = [...cards, `New card ${cards.length + 1}`])}
	/>
{/snippet}

{#snippet well()}
	<WorkWell>
		<div class="px-1.5">{@render head()}</div>
		{#each cards as card (card)}
			<WorkCard>
				{card}
				{#snippet meta()}<span>Oct 28</span><span>2 of 5</span>{/snippet}
			</WorkCard>
		{/each}
	</WorkWell>
{/snippet}

{#snippet properties()}
	<div class="flex flex-col gap-1">
		<PropertyRow label="Assignee" icon={User}>
			<span class="flex min-w-0 items-center gap-2 text-sm">
				<Avatar.Root size="xs" name="Dana Weber" />
				<span class="truncate">Dana Weber</span>
			</span>
		</PropertyRow>
		<PropertyRow label="Due" icon={CalendarBlank}>
			<span class="text-sm tabular-nums">28 Oct</span>
		</PropertyRow>
		<PropertyRow label="Priority" icon={Flag}>
			<span class="text-sm text-muted-foreground">None</span>
		</PropertyRow>
	</div>
{/snippet}

{#snippet held()}
	<WorkWell hue="var(--color-info)" active>
		<div class="px-1.5"><GroupHead label="In progress" hue="var(--color-info)" count={1} /></div>
		<WorkCard>Record the demo video</WorkCard>
		<div class="h-10 {workLooks.hole}" aria-hidden="true"></div>
	</WorkWell>
{/snippet}

{#snippet empty()}
	<WorkWell>
		<div class="px-1.5"><GroupHead label="Done" hue="var(--color-success)" count={0} /></div>
		<p class="{workLooks.hole} py-6 text-center text-xs text-muted-foreground">Nothing here yet</p>
	</WorkWell>
{/snippet}

{#snippet long()}
	<div class="flex flex-col gap-3">
		<WorkWell>
			<div class="px-1.5">
				<GroupHead
					label="Waiting for an answer from the client or a partner"
					hue="var(--color-warning)"
					count={1284}
					onAdd={() => {}}
				/>
			</div>
			<WorkCard>
				https://example.com/reports/2026/quarterly-review-final-version-with-comments
				{#snippet meta()}<span>Oct 28</span><span class="truncate">{longName}</span>{/snippet}
			</WorkCard>
		</WorkWell>
		<PropertyRow label="Assignee and reviewer" icon={User}>
			<span class="truncate text-sm">{longName}</span>
		</PropertyRow>
	</div>
{/snippet}

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="flex min-w-0 flex-col gap-3">
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
		{@render part()}
	</li>
{/snippet}

<div class="flex w-full max-w-sm min-w-0 flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(head, "Group head", "A dot, a name, a count and a button that adds a card.")}
			{@render row(
				well,
				"Well and cards",
				"White cards sit on grey, under the name of their group.",
			)}
			{@render row(properties, "Property rows", "A label on the left and its value on the right.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(
				held,
				"A card held over it",
				"The well takes the colour of its group, and a hole shows where the card lands.",
			)}
			{@render row(empty, "Empty", "A dashed box holds the place.")}
			{@render row(long, "Long words", "A long title wraps. A long name is cut.")}
		</ul>
	</section>
</div>
