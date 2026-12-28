<script lang="ts">
	import type { Snippet } from "svelte";
	import { ArrowRight } from "phosphor-svelte";
	import { StatusDot } from "@heyramzi/ui/status";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { salesStatuses } from "#lib/fixtures/sales.js";

	const shapes = [
		{ variant: "open", name: "Open", use: "The work is still to do." },
		{ variant: "dashed", name: "Dashed", use: "It stands for a group, such as All." },
		{ variant: "progress", name: "In progress", use: "The slice says how far it is." },
		{ variant: "filled", name: "Filled", use: "It's live right now." },
		{ variant: "completed", name: "Done", use: "A check, so nobody needs the green." },
		{ variant: "lost", name: "Stopped", use: "A cross, so nobody needs the red." },
	] as const;
	const slices = [0.1, 0.25, 0.5, 0.75, 1];
	const sizes = [12, 14, 16, 20];

	let deal = $state<(typeof salesStatuses.ids)[number]>("new");
	let done = $state(1);

	function next() {
		const { ids } = salesStatuses;
		deal = ids[(ids.indexOf(deal) + 1) % ids.length];
	}
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid items-center gap-x-8 gap-y-3 @xl:grid-cols-[16rem_minmax(0,1fr)]">
		<div class="flex min-w-0 items-center gap-3">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet config()}
	<ul class="flex flex-col gap-2">
		{#each salesStatuses.ids as id (id)}
			<li class="flex items-center gap-2 text-sm">
				<StatusDot statuses={salesStatuses} status={id} />
				{salesStatuses.label(id)}
			</li>
		{/each}
	</ul>
{/snippet}

{#snippet progress()}
	{#each slices as progress (progress)}
		<StatusDot variant="progress" {progress} color="var(--color-info)" size={16} />
	{/each}
{/snippet}

{#snippet sized()}
	{#each sizes as size (size)}
		<StatusDot statuses={salesStatuses} status="won" {size} />
	{/each}
{/snippet}

{#snippet own()}
	<StatusDot variant="filled" color="#0d9488" />
	<StatusDot variant="completed" color="#c2410c" />
	<StatusDot variant="progress" progress={0.5} color="#db2777" />
{/snippet}

{#snippet moves()}
	<Button size="sm" variant="outline" onclick={next}>
		Next stage <ArrowRight aria-hidden="true" />
	</Button>
	<StatusDot statuses={salesStatuses} status={deal} size={16} />
	<span class="text-sm" aria-live="polite">{salesStatuses.label(deal)}</span>
{/snippet}

{#snippet fills()}
	<Button size="sm" variant="outline" onclick={() => (done = (done % 4) + 1)}>Finish a task</Button>
	<StatusDot variant="progress" progress={done / 4} color="var(--color-info)" size={16} />
	<span class="text-sm tabular-nums" aria-live="polite">{done} of 4</span>
{/snippet}

<div class="@container flex w-full max-w-2xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="grid gap-x-8 gap-y-5 @md:grid-cols-2">
			{#each shapes as { variant, name, use } (variant)}
				<li class="flex gap-3 text-sm">
					<StatusDot {variant} progress={0.4} color="currentColor" size={16} class="mt-0.5" />
					<div>
						<p class="font-medium">{name}</p>
						<p class="text-pretty text-muted-foreground">{use}</p>
					</div>
				</li>
			{/each}
		</ul>
		<ul class="mt-5 flex flex-col gap-8">
			{@render row(
				config,
				"From one list of statuses",
				"The shape and the colour come from the list. The word always sits beside the dot.",
			)}
			{@render row(progress, "Progress", "From a tenth to all of it.")}
			{@render row(sized, "Sizes", "12 in a badge, 14 in a list, 16 in a menu.")}
			{@render row(own, "Your own colour", "A client's stages can keep the client's colours.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(
				moves,
				"The status changes",
				"The new shape draws itself in. It stays still when the page opens.",
			)}
			{@render row(fills, "The slice grows", "It turns from where it was, so nothing blinks.")}
		</ul>
	</section>
</div>
