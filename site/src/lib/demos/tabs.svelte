<script lang="ts">
	import type { Snippet } from "svelte";
	import { CalendarBlank, Kanban, ListBullets } from "phosphor-svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import * as Tabs from "@heyramzi/ui/shadcn/tabs";

	const sizes = ["sm", "default", "lg"] as const;
	const months = ["January", "February", "March", "April", "May", "June", "July", "August"];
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

{#snippet panels()}
	<Tabs.Root value="overview">
		<Tabs.List aria-label="Project">
			<Tabs.Trigger value="overview">Overview</Tabs.Trigger>
			<Tabs.Trigger value="activity">Activity</Tabs.Trigger>
			<Tabs.Trigger value="members">Members</Tabs.Trigger>
		</Tabs.List>
		<Tabs.Content value="overview" class="text-sm">The spring menu ships on 12 March.</Tabs.Content>
		<Tabs.Content value="activity" class="text-sm">Ana moved the photo day to Friday.</Tabs.Content>
		<Tabs.Content value="members" class="text-sm">Ana and Tom work on this one.</Tabs.Content>
	</Tabs.Root>
{/snippet}

{#snippet icons()}
	<Tabs.Root value="list">
		<Tabs.List aria-label="View">
			<Tabs.Trigger value="list"><ListBullets aria-hidden="true" />List</Tabs.Trigger>
			<Tabs.Trigger value="board"><Kanban aria-hidden="true" />Board</Tabs.Trigger>
			<Tabs.Trigger value="calendar"><CalendarBlank aria-hidden="true" />Calendar</Tabs.Trigger>
		</Tabs.List>
	</Tabs.Root>
{/snippet}

{#snippet counts()}
	<Tabs.Root value="open">
		<Tabs.List class="w-full" aria-label="Tasks">
			{#each
				[
					["open", "Open", 12],
					["review", "In review", 3],
					["done", "Done", 48],
				] as [value, label, count] (value)
			}
				<Tabs.Trigger value={String(value)}>
					{label}
					<span class="text-xs tabular-nums text-muted-foreground">{count}</span>
				</Tabs.Trigger>
			{/each}
		</Tabs.List>
	</Tabs.Root>
{/snippet}

{#snippet heights()}
	<div class="flex flex-col items-start gap-3">
		{#each sizes as size (size)}
			<Tabs.Root value="week">
				<Tabs.List {size} aria-label="Period, {size}">
					<Tabs.Trigger value="day">Day</Tabs.Trigger>
					<Tabs.Trigger value="week">Week</Tabs.Trigger>
					<Tabs.Trigger value="month">Month</Tabs.Trigger>
				</Tabs.List>
			</Tabs.Root>
		{/each}
	</div>
{/snippet}

<!-- The part's own focus shadow, held on so the ring can be seen at rest. -->
{#snippet focused()}
	<Tabs.Root value="week">
		<Tabs.List aria-label="Period, focused">
			<Tabs.Trigger value="day">Day</Tabs.Trigger>
			<Tabs.Trigger value="week" class="shadow-(--ring-focus)!">Week</Tabs.Trigger>
			<Tabs.Trigger value="month">Month</Tabs.Trigger>
		</Tabs.List>
	</Tabs.Root>
{/snippet}

{#snippet disabled()}
	<Tabs.Root value="profile">
		<Tabs.List aria-label="Settings">
			<Tabs.Trigger value="profile">Profile</Tabs.Trigger>
			<Tabs.Trigger value="billing" disabled>Billing</Tabs.Trigger>
			<Tabs.Trigger value="team">Team</Tabs.Trigger>
		</Tabs.List>
	</Tabs.Root>
{/snippet}

{#snippet many()}
	<Tabs.Root value="January">
		<Tabs.List aria-label="Month">
			{#each months as month (month)}
				<Tabs.Trigger value={month}>{month}</Tabs.Trigger>
			{/each}
		</Tabs.List>
	</Tabs.Root>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(panels, "With panels", "Each tab shows its own part of one page.")}
			{@render row(icons, "With icons", "An icon helps people find a view they use often.")}
			{@render row(
				counts,
				"Full width, with counts",
				"The tabs share the width. A number says how many.",
			)}
			{@render row(heights, "Sizes", "They're as tall as a small, a normal and a large button.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(
				focused,
				"Focused",
				"The ring shows where you are. The arrow keys change the tab.",
			)}
			{@render row(disabled, "Disabled", "The arrow keys skip a tab that can't be used right now.")}
			{@render row(
				many,
				"Too many to fit",
				"The row scrolls sideways and keeps the open tab in view.",
			)}
		</ul>
	</section>
</div>
