<script lang="ts">
	import type { Snippet } from "svelte";
	import { AiButton, type AiStatus } from "@heyramzi/ui/ai/ai-button";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { FieldError } from "@heyramzi/ui/shadcn/field";

	const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

	let draft = $state<AiStatus>("idle");
	let small = $state<AiStatus>("idle");
	let retry = $state<AiStatus>("idle");
	let failed = $state(true);

	async function run(set: (status: AiStatus) => void) {
		set("processing");
		await wait(1800);
		set("done");
		await wait(2000);
		set("idle");
	}

	function again() {
		failed = false;
		void run((status) => (retry = status));
	}
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid grid-cols-[9rem_minmax(0,1fr)] items-center gap-x-3 @lg:gap-x-6">
		<div class="grid justify-items-start">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet beside()}<AiButton label="Draft a reply" />{/snippet}
{#snippet main()}<AiButton variant="default" label="Write the quote" />{/snippet}
{#snippet quiet()}<AiButton variant="ghost" label="Shorten it" />{/snippet}
{#snippet icon()}
	<AiButton
		iconOnly
		status={small}
		label={small === "done" ? "Title ready" : "Suggest a title"}
		processingLabel="Writing a title..."
		onclick={() => run((status) => (small = status))}
	/>
{/snippet}
{#snippet standard()}<AiButton size="default" label="Draft a reply" />{/snippet}

{#snippet live()}
	<AiButton
		status={draft}
		label={draft === "done" ? "Draft ready" : "Draft a reply"}
		processingLabel="Drafting the reply..."
		onclick={() => run((status) => (draft = status))}
	/>
{/snippet}
{#snippet working()}
	<AiButton status="processing" label="Draft a reply" processingLabel="Drafting the reply..." />
{/snippet}
{#snippet done()}<AiButton status="done" label="Draft ready" />{/snippet}
{#snippet failure()}
	<div class="grid justify-items-start gap-1.5">
		<AiButton
			status={retry}
			label={retry === "done" ? "Draft ready" : failed ? "Try again" : "Draft a reply"}
			processingLabel="Drafting the reply..."
			onclick={again}
		/>
		{#if failed}<FieldError class="text-xs">No draft came back.</FieldError>{/if}
	</div>
{/snippet}
{#snippet disabled()}<AiButton label="Draft a reply" disabled />{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-5">
			{@render row(beside, "Outline", "The usual one. It sits beside the field it writes in.")}
			{@render row(main, "Filled", "The main action of the view.")}
			{@render row(quiet, "Ghost", "A quiet action in a toolbar.")}
			{@render row(icon, "Icon only", "For a tight spot. A screen reader still gets its name.")}
			{@render row(standard, "Default size", "32px, to match the buttons beside it.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-5">
			{@render row(
				live,
				"Rest",
				"Click it. The draft takes 2 seconds, then a check says it worked.",
			)}
			{@render row(working, "Working", "A spinner takes the label's place, and the width holds.")}
			{@render row(done, "Done", "The label says what's ready. A screen reader hears it.")}
			{@render row(failure, "Failed", "The label offers another try. Click it and it works.")}
			{@render row(disabled, "Disabled", "There's nothing to write from yet.")}
		</ul>
	</section>
</div>
