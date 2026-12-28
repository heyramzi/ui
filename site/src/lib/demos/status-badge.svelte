<script lang="ts">
	import type { Snippet } from "svelte";
	import { ArrowRight, CheckCircle, Clock, PencilSimple, WarningCircle } from "phosphor-svelte";
	import { StatusBadge, defineStatuses } from "@heyramzi/ui/status";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { salesStatuses } from "#lib/fixtures/sales.js";

	const invoices = defineStatuses({
		draft: { label: "Draft", tone: "neutral", icon: PencilSimple },
		sent: { label: "Sent", tone: "info", icon: Clock },
		paid: { label: "Paid", tone: "success", icon: CheckCircle },
		late: { label: "Late", tone: "destructive", icon: WarningCircle },
	});
	const tones = [
		{ tone: "neutral", label: "Paused" },
		{ tone: "accent", label: "New" },
		{ tone: "info", label: "Scheduled" },
		{ tone: "success", label: "Connected" },
		{ tone: "warning", label: "Reconnect" },
		{ tone: "destructive", label: "Failed" },
	] as const;

	let invoice = $state<(typeof invoices.ids)[number]>("draft");
	let syncing = $state(true);

	function next() {
		const { ids } = invoices;
		invoice = ids[(ids.indexOf(invoice) + 1) % ids.length];
	}
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid items-center gap-x-8 gap-y-3 @xl:grid-cols-[18rem_minmax(0,1fr)]">
		<div class="flex min-w-0 flex-wrap items-center gap-2">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet shapes()}
	{#each salesStatuses.ids as id (id)}
		<StatusBadge statuses={salesStatuses} status={id} />
	{/each}
{/snippet}

{#snippet icons()}
	{#each invoices.ids as id (id)}
		<StatusBadge statuses={invoices} status={id} />
	{/each}
{/snippet}

{#snippet dots()}
	{#each tones as { tone, label } (tone)}
		<StatusBadge {tone} dot>{label}</StatusBadge>
	{/each}
{/snippet}

{#snippet words()}
	{#each tones as { tone, label } (tone)}
		<StatusBadge {tone}>{label}</StatusBadge>
	{/each}
{/snippet}

{#snippet asWritten()}
	<StatusBadge tone="info" capitalize={false}>3 days left</StatusBadge>
	<StatusBadge tone="warning" capitalize={false}>due on 12 March</StatusBadge>
{/snippet}

{#snippet changes()}
	<Button size="sm" variant="outline" onclick={next}>
		Next step <ArrowRight aria-hidden="true" />
	</Button>
	<span aria-live="polite"><StatusBadge statuses={invoices} status={invoice} /></span>
{/snippet}

{#snippet works()}
	<Button size="sm" variant="outline" onclick={() => (syncing = !syncing)}>
		{syncing ? "Stop" : "Start"}
	</Button>
	<span aria-live="polite">
		<StatusBadge tone={syncing ? "info" : "success"} busy={syncing} busyLabel="please wait" dot>
			{syncing ? "Importing" : "Imported"}
		</StatusBadge>
	</span>
{/snippet}

{#snippet long()}
	<div class="w-40 min-w-0 rounded-lg border border-border p-2">
		<StatusBadge tone="warning" dot capitalize={false} title="Waiting for the client's signature">
			Waiting for the client's signature
		</StatusBadge>
	</div>
{/snippet}

<div class="@container flex w-full max-w-2xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(
				shapes,
				"From one list of statuses",
				"The list gives the word, the colour and the shape.",
			)}
			{@render row(icons, "With your icons", "An icon in the list takes the place of the shape.")}
			{@render row(dots, "With a dot", "A connection or a job that has no list of its own.")}
			{@render row(words, "The word alone", "For a table where every row has one.")}
			{@render row(
				asWritten,
				"As you wrote it",
				"Turn the capitals off for a number, a date or a name.",
			)}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(
				changes,
				"The status changes",
				"The colour, the icon and the word fade over together. Nothing moves when the page opens.",
			)}
			{@render row(
				works,
				"Working",
				"The ring turns while a job runs. A screen reader hears it too.",
			)}
			{@render row(long, "Too long for its place", "The end is cut. Point at it to read it all.")}
		</ul>
	</section>
</div>
