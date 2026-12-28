<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import * as Pagination from "@heyramzi/ui/shadcn/pagination";

	let page = $state(2);
	let invoices = $state(3);
	let wide = $state(8);
	let first = $state(1);
	let last = $state(10);
	let many = $state(124);
	let few = $state(2);
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="flex flex-col gap-3">
		<div class="flex min-w-0">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet pager(
	label: string,
	pages: number,
	get: () => number,
	set: (next: number) => void,
	siblings?: number,
)}
	<Pagination.Root
		class="mx-0 justify-start"
		aria-label={label}
		count={pages * 10}
		siblingCount={siblings}
		bind:page={get, set}
	>
		{#snippet children({ pages: items, currentPage })}
			<Pagination.Content>
				<Pagination.Item><Pagination.Previous /></Pagination.Item>
				{#each items as item (item.key)}
					<Pagination.Item>
						{#if item.type === "ellipsis"}
							<Pagination.Ellipsis />
						{:else}
							<Pagination.Link page={item} isActive={currentPage === item.value} />
						{/if}
					</Pagination.Item>
				{/each}
				<Pagination.Item><Pagination.Next /></Pagination.Item>
			</Pagination.Content>
		{/snippet}
	</Pagination.Root>
{/snippet}

{#snippet numbers()}
	{@render pager(
		"Pages of clients",
		10,
		() => page,
		(next) => (page = next),
	)}
{/snippet}

{#snippet arrows()}
	<Pagination.Root
		class="mx-0 justify-start"
		aria-label="Pages of invoices"
		count={96}
		bind:page={invoices}
	>
		{#snippet children({ range })}
			<Pagination.Content>
				<Pagination.Item><Pagination.Previous /></Pagination.Item>
				<Pagination.Item class="px-2 text-sm text-muted-foreground tabular-nums">
					<span role="status">{range.start} to {range.end} of 96</span>
				</Pagination.Item>
				<Pagination.Item><Pagination.Next /></Pagination.Item>
			</Pagination.Content>
		{/snippet}
	</Pagination.Root>
{/snippet}

{#snippet siblings()}
	{@render pager(
		"Pages of tasks",
		20,
		() => wide,
		(next) => (wide = next),
		2,
	)}
{/snippet}

{#snippet start()}
	{@render pager(
		"Pages, at the start",
		10,
		() => first,
		(next) => (first = next),
	)}
{/snippet}

{#snippet end()}
	{@render pager(
		"Pages, at the end",
		10,
		() => last,
		(next) => (last = next),
	)}
{/snippet}

{#snippet hundreds()}
	{@render pager(
		"Pages, many",
		240,
		() => many,
		(next) => (many = next),
	)}
{/snippet}

{#snippet three()}
	{@render pager(
		"Pages, few",
		3,
		() => few,
		(next) => (few = next),
	)}
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(numbers, "Numbers", "Click a page and the box slides to it.")}
			{@render row(arrows, "Arrows only", "The rows on screen replace the numbers.")}
			{@render row(siblings, "More numbers", "2 pages show on each side of the current one.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(start, "First page", "There is nothing before it, so Previous is off.")}
			{@render row(end, "Last page", "There is nothing after it, so Next is off.")}
			{@render row(hundreds, "Many pages", "The dots stand for the pages left out.")}
			{@render row(three, "Few pages", "Every page fits, so there are no dots.")}
		</ul>
	</section>
</div>
