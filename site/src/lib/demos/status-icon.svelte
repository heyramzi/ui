<script lang="ts">
	import type { Snippet } from "svelte";
	import { ArrowRight, Check, CircleDashed, HourglassMedium, X } from "phosphor-svelte";
	import { StatusIcon, defineStatuses } from "@heyramzi/ui/status";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { salesStatuses } from "#lib/fixtures/sales.js";

	const checks = defineStatuses({
		queued: { label: "Queued", tone: "neutral", icon: CircleDashed },
		running: { label: "Running", tone: "info", icon: HourglassMedium },
		passed: { label: "Passed", tone: "success", icon: Check },
		failed: { label: "Failed", tone: "destructive", icon: X },
	});
	const pages = [
		{ name: "Home", status: "passed" },
		{ name: "Pricing", status: "running" },
		{ name: "Contact", status: "failed" },
	];
	const sizes = [12, 14, 16, 20];

	let check = $state<(typeof checks.ids)[number]>("queued");
	let deal = $state<(typeof salesStatuses.ids)[number]>("proposal");

	function next() {
		check = checks.ids[(checks.ids.indexOf(check) + 1) % checks.ids.length];
	}
	function nextDeal() {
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

{#snippet icons()}
	<ul class="flex flex-col gap-2">
		{#each checks.ids as id (id)}
			<li class="flex items-center gap-2 text-sm">
				<StatusIcon statuses={checks} status={id} />
				{checks.label(id)}
			</li>
		{/each}
	</ul>
{/snippet}

{#snippet shapes()}
	<ul class="flex flex-col gap-2">
		{#each salesStatuses.ids as id (id)}
			<li class="flex items-center gap-2 text-sm">
				<StatusIcon statuses={salesStatuses} status={id} />
				{salesStatuses.label(id)}
			</li>
		{/each}
	</ul>
{/snippet}

{#snippet alone()}
	<ul class="w-full max-w-56">
		{#each pages as { name, status } (name)}
			<li class="flex h-8 items-center justify-between border-b border-border text-sm">
				{name}
				<StatusIcon statuses={checks} {status} label={checks.label(status)} />
			</li>
		{/each}
	</ul>
{/snippet}

{#snippet sized()}
	{#each sizes as size (size)}
		<StatusIcon statuses={checks} status="passed" {size} />
	{/each}
{/snippet}

{#snippet changes()}
	<Button size="sm" variant="outline" onclick={next}>
		Next step <ArrowRight aria-hidden="true" />
	</Button>
	<StatusIcon statuses={checks} status={check} size={16} />
	<span class="text-sm" aria-live="polite">{checks.label(check)}</span>
{/snippet}

{#snippet redraws()}
	<Button size="sm" variant="outline" onclick={nextDeal}>
		Next stage <ArrowRight aria-hidden="true" />
	</Button>
	<StatusIcon statuses={salesStatuses} status={deal} size={16} />
	<span class="text-sm" aria-live="polite">{salesStatuses.label(deal)}</span>
{/snippet}

<div class="@container flex w-full max-w-2xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(
				icons,
				"Your icons",
				"Give each status its own drawing, so it reads without the colour.",
			)}
			{@render row(shapes, "No icon in the list", "It draws the Status dot's shape.")}
			{@render row(
				alone,
				"With no word beside it",
				"Give it a label, and a screen reader says the status.",
			)}
			{@render row(sized, "Sizes", "At 12 the lines get thicker, so they stay clear.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(
				changes,
				"The status changes",
				"The new icon fades in. It stays still when the page opens.",
			)}
			{@render row(redraws, "The shape changes", "A check or a cross draws itself in.")}
		</ul>
	</section>
</div>
