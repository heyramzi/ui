<script lang="ts">
	import type { Snippet } from "svelte";
	import { CalendarBlank, Kanban, ListBullets } from "phosphor-svelte";
	import { LANGUAGE_FLAGS } from "@heyramzi/ui/components/language-flag";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import {
		AnimatedTabs,
		SectionRuns,
		SegmentedFilter,
		SegmentedNav,
	} from "@heyramzi/ui/components/segmented";
	import * as Tabs from "@heyramzi/ui/shadcn/tabs";

	const project = [
		{ value: "overview", label: "Overview" },
		{ value: "activity", label: "Activity" },
		{ value: "members", label: "Members" },
	];
	const views = [
		{ value: "list", label: "List", icon: ListBullets },
		{ value: "board", label: "Board", icon: Kanban },
		{ value: "calendar", label: "Calendar", icon: CalendarBlank },
	];
	const tasks = [
		{ value: "open", label: "Open", count: 12 },
		{ value: "review", label: "In review", count: 3 },
		{ value: "done", label: "Done", count: 0 },
	];
	const billing = [
		{ value: "monthly", label: "Monthly" },
		{ value: "yearly", label: "Yearly", badge: "Save 20%" },
	];
	const languages = [
		{ value: "en", label: "English", image: LANGUAGE_FLAGS.en },
		{ value: "fr", label: "French", image: LANGUAGE_FLAGS.fr },
	];
	const sources = [
		{ value: "all", label: "All" },
		{ value: "mail", label: "Mail", group: { id: "inbox" } },
		{ value: "chat", label: "Chat", group: { id: "inbox" } },
		{ value: "calls", label: "Calls", group: { id: "log" } },
	];
	const months = ["January", "February", "March", "April", "May", "June", "July", "August"].map(
		(label) => ({ value: label, label }),
	);

	// The links go to the two halves of this page.
	const sections = [
		{ href: "#segmented-kinds", label: "Kinds" },
		{ href: "#segmented-states", label: "States" },
	];
	let here = $state(sections[0].href);

	let tab = $state("overview");
	let rule = $state("overview");
	let view = $state("list");
	let task = $state("open");
	let cycle = $state("monthly");
	let language = $state("fr");
	let mark = $state("fr");
	let source = $state("all");
	let wide = $state("review");
	let focus = $state("activity");
	let month = $state("July");
	let scrolled = $state("July");
</script>

<svelte:window
	onhashchange={() => {
		if (sections.some(({ href }) => href === location.hash)) here = location.hash;
	}}
/>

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
	<AnimatedTabs tabs={project} bind:value={tab} ariaLabel="Project">
		<Tabs.Content value="overview" class="text-sm">The spring menu ships on 12 March.</Tabs.Content>
		<Tabs.Content value="activity" class="text-sm">Ana moved the photo day to Friday.</Tabs.Content>
		<Tabs.Content value="members" class="text-sm">Ana and Tom work on this one.</Tabs.Content>
	</AnimatedTabs>
{/snippet}

{#snippet underline()}
	<AnimatedTabs
		tabs={project}
		bind:value={rule}
		variant="underline"
		ariaLabel="Project, underlined"
	>
		<Tabs.Content value="overview" class="text-sm">The spring menu ships on 12 March.</Tabs.Content>
		<Tabs.Content value="activity" class="text-sm">Ana moved the photo day to Friday.</Tabs.Content>
		<Tabs.Content value="members" class="text-sm">Ana and Tom work on this one.</Tabs.Content>
	</AnimatedTabs>
{/snippet}

{#snippet filter()}
	<SegmentedFilter options={tasks} bind:value={task} ariaLabel="Task status" block={false} />
{/snippet}

{#snippet links()}
	<SegmentedNav items={sections} current={here} ariaLabel="Parts of this page" />
{/snippet}

{#snippet runs()}
	<SectionRuns
		strip={{
			current: here,
			ariaLabel: "Steps",
			runs: [
				{ items: sections },
				{ label: "Read", items: [{ href: "#segmented-page", label: "Whole page" }] },
			],
		}}
	/>
{/snippet}

{#snippet icons()}
	<SegmentedFilter options={views} bind:value={view} ariaLabel="View" block={false} />
{/snippet}

{#snippet flags()}
	<div class="flex flex-wrap items-center gap-3">
		<SegmentedFilter options={languages} bind:value={language} ariaLabel="Language" block={false} />
		<SegmentedFilter
			options={languages}
			bind:value={mark}
			ariaLabel="Language, flags alone"
			block={false}
			iconOnly
		/>
	</div>
{/snippet}

{#snippet badge()}
	<SegmentedFilter options={billing} bind:value={cycle} ariaLabel="Billing" block={false} />
{/snippet}

{#snippet groups()}
	<AnimatedTabs tabs={sources} bind:value={source} ariaLabel="Source" />
{/snippet}

{#snippet full()}
	<SegmentedFilter options={tasks} bind:value={wide} ariaLabel="Task status, full width" />
{/snippet}

<!-- The part's own focus shadow, held on so the ring can be seen at rest. -->
{#snippet focused()}
	<div class="[&_[data-state=on]]:shadow-(--ring-focus-inset)!">
		<SegmentedFilter
			options={project}
			bind:value={focus}
			ariaLabel="Project, focused"
			block={false}
		/>
	</div>
{/snippet}

{#snippet more()}
	<SegmentedFilter options={months} bind:value={month} ariaLabel="Month" max={4} block={false} />
{/snippet}

{#snippet scrolls()}
	<SegmentedFilter
		options={months}
		bind:value={scrolled}
		ariaLabel="Month, all shown"
		max="none"
		block={false}
	/>
{/snippet}

<div id="segmented-page" class="@container flex w-full max-w-3xl scroll-mt-24 flex-col gap-12">
	<section id="segmented-kinds" class="flex scroll-mt-24 flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(panels, "Tabs", "Each one opens its own panel under the row.")}
			{@render row(
				underline,
				"Underlined",
				"A line marks the open tab. It suits the top of a page.",
			)}
			{@render row(filter, "Filter", "It narrows the list below. A number says how many.")}
			{@render row(links, "Links", "Each one is a real link, so the back button works.")}
			{@render row(runs, "Steps and a reference", "What people read beside the steps sits apart.")}
			{@render row(icons, "With icons", "An icon helps people find a view they use often.")}
			{@render row(flags, "With marks", "A flag or a logo can stand alone when everyone knows it.")}
			{@render row(badge, "With a note", "A few words say why to pick that one.")}
			{@render row(groups, "In groups", "A thin line parts one group from the next.")}
			{@render row(full, "Full width", "The segments share the row, for a narrow side panel.")}
		</ul>
	</section>

	<section id="segmented-states" class="flex scroll-mt-24 flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(
				focused,
				"Focused",
				"The ring shows where you are. The arrow keys move it along.",
			)}
			{@render row(
				more,
				"Too many to fit",
				"The rest go in a menu. The one you pick comes out into the row.",
			)}
			{@render row(
				scrolls,
				"All of them shown",
				"The row scrolls sideways and keeps the picked one in view.",
			)}
		</ul>
	</section>
</div>
