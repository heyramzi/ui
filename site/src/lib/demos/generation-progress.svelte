<script lang="ts">
	import type { Snippet } from "svelte";
	import { GenerationProgress } from "@heyramzi/ui/ai/generation-progress";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Button } from "@heyramzi/ui/shadcn/button";

	const steps = ["Reading the brief", "Writing the intro", "Checking the figures"];

	let run = $state<"ready" | "generating" | "done">("ready");
	let completed = $state(1);
	let retrying = $state(false);

	function write() {
		completed = 1;
		run = "generating";
	}

	$effect(() => {
		if (run !== "generating") return;
		const timer = setInterval(() => {
			if (completed === steps.length) run = "done";
			else completed += 1;
		}, 1800);
		return () => clearInterval(timer);
	});
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid items-center gap-x-8 gap-y-3 @2xl:grid-cols-[20rem_minmax(0,1fr)]">
		<div class="w-full max-w-80 min-w-0 text-sm">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet known()}
	<GenerationProgress
		status="generating"
		label="Writing the proposal"
		progress={{ completed: 2, total: 5, currentStep: "Outlining three sections" }}
	/>
{/snippet}

{#snippet unknown()}
	<GenerationProgress status="generating" label="Waiting for the model" />
{/snippet}

{#snippet timed()}
	<GenerationProgress status="generating" label="Reading 40 invoices" showElapsed />
{/snippet}

{#snippet long()}
	<GenerationProgress
		status="generating"
		label="Writing the proposal for Marlow Bakery's rebrand and new website"
		progress={{
			completed: 11,
			total: 12,
			currentStep: "Checking every figure against the signed statement of work",
		}}
		showElapsed
	/>
{/snippet}

{#snippet whole()}
	<div class="flex flex-col items-start gap-3">
		<!-- It stays on the page when it's idle, so a screen reader is listening before the first step. -->
		<div class="w-full">
			<GenerationProgress
				status={run === "generating" ? "generating" : "idle"}
				label="Writing the proposal"
				progress={{ completed, total: steps.length, currentStep: steps[completed - 1] }}
			/>
			<p role="status">{run === "done" ? "The proposal is ready." : ""}</p>
		</div>
		<Button variant="outline" size="sm" loading={run === "generating"} onclick={write}>
			{run === "done" ? "Write it again" : "Write the proposal"}
		</Button>
	</div>
{/snippet}

{#snippet failed()}
	<div class="flex flex-col items-start gap-3">
		<GenerationProgress
			class="w-full"
			status={retrying ? "generating" : "failed"}
			label="Writing the proposal"
		/>
		<Button variant="outline" size="sm" onclick={() => (retrying = !retrying)}>
			{retrying ? "Fail it" : "Retry"}
		</Button>
	</div>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(
				known,
				"Known steps",
				"The bar fills with each step, and a screen reader says the new one.",
			)}
			{@render row(
				unknown,
				"Unknown length",
				"The bar sweeps, since nobody knows how long it takes.",
			)}
			{@render row(timed, "With a timer", "The seconds show that a long job is still going.")}
			{@render row(long, "Long words", "The label wraps, and the step is cut short.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(
				whole,
				"Start to finish",
				"The bar leaves when the work ends, and a screen reader says it's ready.",
			)}
			{@render row(failed, "Failed", "Nothing moves any more. A button beside it tries again.")}
		</ul>
	</section>
</div>
