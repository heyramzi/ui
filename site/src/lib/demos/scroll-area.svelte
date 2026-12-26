<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { ScrollArea } from "@heyramzi/ui/shadcn/scroll-area";

	const tasks = [
		"Book the photo shoot",
		"Send the moodboard",
		"Draw three logo routes",
		"Pick the paper stock",
		"Write the menu headings",
		"Check the sign size",
		"Export the icon set",
		"Order print samples",
		"Fix the invoice footer",
		"Hand over the files",
	];
	const weeks = [
		{ dates: "2 to 6 March", work: "Research" },
		{ dates: "9 to 13 March", work: "Sketches" },
		{ dates: "16 to 20 March", work: "Logo routes" },
		{ dates: "23 to 27 March", work: "Client review" },
		{ dates: "30 March to 3 April", work: "Final files" },
	];
	const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Total"];
	const hours = [
		{ project: "Atelier Morel", logged: [3, 4.5, 2, 6, 1.5] },
		{ project: "Northwind Coffee", logged: [2, 0, 3.5, 1, 4] },
		{ project: "Harbour Dental", logged: [1, 2, 1.5, 0, 2.5] },
		{ project: "Studio website", logged: [0, 1, 0, 0.5, 0] },
		{ project: "Client calls", logged: [1.5, 0.5, 1, 0.5, 0] },
		{ project: "Invoices", logged: [0.5, 0, 0, 0, 1] },
		{ project: "Hiring", logged: [0, 0, 1, 0, 0.5] },
	];

	const total = (logged: number[]) => logged.reduce((sum, hour) => sum + hour, 0);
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

{#snippet taskList()}
	<ul class="flex flex-col gap-3 p-4 text-sm">
		{#each tasks as task (task)}<li>{task}</li>{/each}
	</ul>
{/snippet}

{#snippet vertical()}
	<ScrollArea aria-label="Tasks" class="h-44 rounded-xl border">{@render taskList()}</ScrollArea>
{/snippet}

{#snippet horizontal()}
	<ScrollArea orientation="horizontal" aria-label="Weeks of the project" class="rounded-xl border">
		<ol class="flex w-max gap-6 p-4 text-sm">
			{#each weeks as { dates, work } (dates)}
				<li>
					<p class="font-medium">{work}</p>
					<p class="text-muted-foreground tabular-nums">{dates}</p>
				</li>
			{/each}
		</ol>
	</ScrollArea>
{/snippet}

{#snippet both()}
	<ScrollArea orientation="both" aria-label="Timesheet" class="h-44 rounded-xl border">
		<table class="mb-2 w-max text-sm">
			<thead class="text-muted-foreground">
				<tr>
					<th scope="col" class="py-2 pr-6 pl-4 text-left font-normal">Hours</th>
					{#each days as day (day)}
						<th scope="col" class="py-2 pr-6 text-right font-normal">{day}</th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#each hours as { project, logged } (project)}
					<tr>
						<th scope="row" class="py-2 pr-6 pl-4 text-left font-normal">{project}</th>
						{#each [...logged, total(logged)] as hour, index (index)}
							<td class="py-2 pr-6 text-right tabular-nums">{hour.toFixed(1)}</td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</ScrollArea>
{/snippet}

{#snippet auto()}
	<ScrollArea aria-label="Tasks" class="h-32 rounded-xl border">{@render taskList()}</ScrollArea>
{/snippet}

{#snippet hover()}
	<ScrollArea type="hover" aria-label="Tasks" class="h-32 rounded-xl border">
		{@render taskList()}
	</ScrollArea>
{/snippet}

{#snippet scroll()}
	<ScrollArea type="scroll" aria-label="Tasks" class="h-32 rounded-xl border">
		{@render taskList()}
	</ScrollArea>
{/snippet}

{#snippet short()}
	<ScrollArea aria-label="Tasks for today" class="h-32 rounded-xl border">
		<ul class="flex flex-col gap-3 p-4 text-sm">
			{#each tasks.slice(0, 3) as task (task)}<li>{task}</li>{/each}
		</ul>
	</ScrollArea>
{/snippet}

<!-- A keyboard can only scroll a region it can focus (axe scrollable-region-focusable). -->
{#snippet native()}
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div role="region" aria-label="Tasks" tabindex="0" class="h-32 overflow-auto rounded-xl border">
		{@render taskList()}
	</div>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Directions" />
		<ul class="flex flex-col gap-8">
			{@render row(vertical, "Vertical", "A list taller than its box. Give the box a height.")}
			{@render row(
				horizontal,
				"Horizontal",
				"One line of things that's wider than its box, like the weeks of a project.",
			)}
			{@render row(both, "Both", "A table that's too wide and too tall, like a timesheet.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="When the bar shows" />
		<ul class="flex flex-col gap-8">
			{@render row(
				auto,
				"Auto",
				"It shows when there's more to see, with a mouse, a finger or the arrow keys. This is the default.",
			)}
			{@render row(short, "Auto, and it all fits", "There's nothing to scroll, so there's no bar.")}
			{@render row(scroll, "Scroll", "It shows while the list moves, then it goes away.")}
			{@render row(
				hover,
				"Hover",
				"It shows while the pointer is over the box. A keyboard never shows it.",
			)}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="Scroll area or the browser's own?" />
		<ul class="flex flex-col gap-8">
			{@render row(
				native,
				"overflow-auto",
				"Start with this one. It works everywhere, but the bar can take a strip off the side.",
			)}
			{@render row(
				auto,
				"ScrollArea",
				"Use it in a small box with no room for that strip. The bar floats over the content and looks the same on Mac and Windows.",
			)}
		</ul>
	</section>
</div>
