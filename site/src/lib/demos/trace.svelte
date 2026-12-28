<script lang="ts">
	import { onMount, type Snippet } from "svelte";
	import {
		ArrowSquareOut,
		Brain,
		CheckCircle,
		CircleDashed,
		FileText,
		Globe,
		Terminal,
		XCircle,
	} from "phosphor-svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import * as CodeBlock from "@heyramzi/ui/shadcn/code-block";
	import { Spinner } from "@heyramzi/ui/shadcn/spinner";
	import * as Trace from "@heyramzi/ui/shadcn/trace";

	type Status = "pending" | "running" | "error" | undefined;

	const THOUGHT =
		"The quote is in euros and the invoice is in dollars. I should check the rate on the day of the invoice, then compare the totals.";
	const DIFF = "package.json | 2 ++\n1 file changed, 2 insertions(+)";
	const REFUSED = "ERR_PNPM_OUTDATED_LOCKFILE  pnpm-lock.yaml is not up to date with package.json";
	/** The icon shows a step's state to the eye only, so these words say it. */
	const SAID = { done: "done", running: "running", pending: "waiting", error: "failed" };
	const sources = [
		{ title: "Exchange rates, 14 March 2026", at: "#trace-kinds" },
		{ title: "Invoice 2026-031, Harbour Coffee", at: "#trace-states" },
	];
	const plan: { text: string; status: Status }[] = [
		{ text: "Read the invoice", status: undefined },
		{ text: "Find the rate on that day", status: "running" },
		{ text: "Compare the totals", status: "pending" },
	];

	// It opens while the model thinks and folds once it's done, until you press it yourself.
	let run = $state<{ thought: number; step: 0 | 1 | 2 }>({ thought: THOUGHT.length, step: 2 });
	let chosen = $state<boolean>();
	let played = $state(false);
	let timer: ReturnType<typeof setInterval> | undefined;
	const thinking = $derived(run.step === 0);
	const checking = $derived(run.step === 1);

	function replay() {
		clearInterval(timer);
		chosen = undefined;
		played = true;
		run = { thought: 0, step: 0 };
		timer = setInterval(() => {
			run.thought += 3;
			if (run.thought > THOUGHT.length) run.step = 1;
			if (run.thought < THOUGHT.length + 100) return;
			run.step = 2;
			clearInterval(timer);
		}, 40);
	}

	onMount(() => () => clearInterval(timer));
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid items-start gap-x-10 gap-y-3 @2xl:grid-cols-[24rem_minmax(0,1fr)]">
		<div class="w-full max-w-96 min-w-0">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet mark(status: Status)}
	<Trace.Icon>
		{#if status === "running"}<Spinner />
		{:else if status === "pending"}<CircleDashed aria-hidden="true" />
		{:else if status === "error"}<XCircle aria-hidden="true" />
		{:else}<CheckCircle aria-hidden="true" />{/if}
	</Trace.Icon>
{/snippet}

{#snippet step(status: Status, title: string, detail?: string)}
	<Trace.Line {status}>
		{@render mark(status)}
		<Trace.Title>{title}<span class="sr-only">, {SAID[status ?? "done"]}</span></Trace.Title>
		{#if detail}<Trace.Description>{detail}</Trace.Description>{/if}
	</Trace.Line>
{/snippet}

{#snippet line()}
	<Trace.Root>
		<Trace.Line>
			<Trace.Icon><FileText aria-hidden="true" /></Trace.Icon>
			<Trace.Title>Read the invoice from Harbour Coffee</Trace.Title>
			<Trace.Description>3 pages</Trace.Description>
		</Trace.Line>
	</Trace.Root>
{/snippet}

{#snippet thought()}
	<Trace.Root>
		<Trace.Collapsible>
			<Trace.CollapsibleTrigger>
				<Trace.Line>
					<Trace.Icon><Brain aria-hidden="true" /></Trace.Icon>
					<Trace.Title>Thought for 5 seconds</Trace.Title>
				</Trace.Line>
			</Trace.CollapsibleTrigger>
			<Trace.CollapsibleContent>{THOUGHT}</Trace.CollapsibleContent>
		</Trace.Collapsible>
	</Trace.Root>
{/snippet}

{#snippet tool()}
	<Trace.Root>
		<Trace.Collapsible open>
			<Trace.CollapsibleTrigger>
				<Trace.Line>
					<Trace.Icon><Terminal aria-hidden="true" /></Trace.Icon>
					<Trace.Title>Ran git diff --stat</Trace.Title>
				</Trace.Line>
			</Trace.CollapsibleTrigger>
			<Trace.CollapsibleContent>
				<CodeBlock.Root size="sm"><CodeBlock.Content wrap code={DIFF} /></CodeBlock.Root>
			</Trace.CollapsibleContent>
		</Trace.Collapsible>
	</Trace.Root>
{/snippet}

{#snippet links()}
	<Trace.Root>
		<Trace.Collapsible open>
			<Trace.CollapsibleTrigger>
				<Trace.Line>
					<Trace.Icon><Globe aria-hidden="true" /></Trace.Icon>
					<Trace.Title>Used 2 sources</Trace.Title>
				</Trace.Line>
			</Trace.CollapsibleTrigger>
			<Trace.CollapsibleContent>
				<Trace.Root>
					{#each sources as source (source.at)}
						<a href={source.at}>
							<Trace.Line>
								<Trace.Title>{source.title}</Trace.Title>
								<Trace.Icon><ArrowSquareOut aria-hidden="true" /></Trace.Icon>
							</Trace.Line>
						</a>
					{/each}
				</Trace.Root>
			</Trace.CollapsibleContent>
		</Trace.Collapsible>
	</Trace.Root>
{/snippet}

{#snippet steps()}
	<Trace.Root>
		{#each plan as { text, status } (text)}{@render step(status, text)}{/each}
	</Trace.Root>
{/snippet}

{#snippet live()}
	<Trace.Root>
		<Trace.Collapsible open={chosen ?? thinking} onOpenChange={(open) => (chosen = open)}>
			<Trace.CollapsibleTrigger>
				{@render step(
					thinking ? "running" : undefined,
					thinking ? "Thinking" : "Thought for 5 seconds",
				)}
			</Trace.CollapsibleTrigger>
			<Trace.CollapsibleContent>{THOUGHT.slice(0, run.thought)}</Trace.CollapsibleContent>
		</Trace.Collapsible>
		{#if !thinking}
			{@render step(
				checking ? "running" : undefined,
				checking ? "Checking the rate" : "Checked the rate",
				checking ? undefined : "1.08",
			)}
		{/if}
	</Trace.Root>
	<!-- The rows say nothing by themselves, so one line tells a screen reader where it is. -->
	<p role="status" class="sr-only">
		{played ? (thinking ? "Thinking" : checking ? "Checking the rate" : "Done") : ""}
	</p>
	<Button variant="outline" size="sm" class="mt-4" onclick={replay}>Play it again</Button>
{/snippet}

{#snippet running()}
	<Trace.Root>{@render step("running", "Looking for the rate", "2 sources")}</Trace.Root>
{/snippet}

{#snippet waiting()}
	<Trace.Root>{@render step("pending", "Compare the totals")}</Trace.Root>
{/snippet}

{#snippet failed()}
	<Trace.Root>
		<Trace.Collapsible open>
			<Trace.CollapsibleTrigger>
				{@render step("error", "Couldn't run pnpm install")}
			</Trace.CollapsibleTrigger>
			<Trace.CollapsibleContent>
				<CodeBlock.Root size="sm" variant="destructive">
					<CodeBlock.Content wrap code={REFUSED} />
				</CodeBlock.Root>
			</Trace.CollapsibleContent>
		</Trace.Collapsible>
	</Trace.Root>
{/snippet}

{#snippet long()}
	<Trace.Root>
		<Trace.Collapsible>
			<Trace.CollapsibleTrigger>
				{@render step(
					undefined,
					"Ran git diff --stat HEAD~1 -- package.json pnpm-lock.yaml apps/web",
				)}
			</Trace.CollapsibleTrigger>
			<Trace.CollapsibleContent>
				<CodeBlock.Root size="sm"><CodeBlock.Content wrap code={DIFF} /></CodeBlock.Root>
			</Trace.CollapsibleContent>
		</Trace.Collapsible>
	</Trace.Root>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section id="trace-kinds" class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-10">
			{@render row(
				line,
				"One step",
				"It has an icon, what happened, and a figure if there is one.",
			)}
			{@render row(thought, "A thought", "Press it to read what the model was thinking.")}
			{@render row(tool, "A command", "What it printed is folded under it.")}
			{@render row(links, "Sources", "Each one is a link.")}
			{@render row(steps, "A plan", "One step is done, one is running and one waits.")}
		</ul>
	</section>

	<section id="trace-states" class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-10">
			{@render row(live, "Live", "The thought stays open while it's written, then folds.")}
			{@render row(running, "Running", "The words shimmer until the step is over.")}
			{@render row(waiting, "Waiting", "The circle is dashed until the step starts.")}
			{@render row(failed, "Failed", "It turns red, and the reason is under it.")}
			{@render row(long, "A long step", "The line is cut, and the arrow stays in reach.")}
		</ul>
	</section>
</div>
