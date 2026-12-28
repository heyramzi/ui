<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Suggestion, Suggestions } from "@heyramzi/ui/ai/suggestion";
	import { Input } from "@heyramzi/ui/shadcn/input";
	import { ArrowRight } from "phosphor-svelte";

	const ideas = [
		"Chase the unpaid invoices",
		"Draft a quote for Acme Freight",
		"Who hasn't replied this week?",
		"Plan Thursday's client call",
	];
	const long =
		"Compare what Northwind paid last year with this year, and tell me which months went down and why";

	let value = $state("");
	let field = $state<HTMLInputElement | null>(null);

	function fill(suggestion: string) {
		value = suggestion;
		field?.focus();
	}
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="flex flex-col gap-3">
		<div class="w-full max-w-140">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet wrapped()}
	<div class="flex flex-col gap-3">
		<Suggestions>
			{#each ideas as idea (idea)}
				<Suggestion suggestion={idea} onclick={fill} />
			{/each}
		</Suggestions>
		<Input
			bind:ref={field}
			bind:value
			autocomplete="off"
			placeholder="Ask about a client"
			aria-label="Your question"
		/>
	</div>
{/snippet}

{#snippet stacked()}
	<Suggestions label="Starting points" class="max-w-88 flex-col items-stretch gap-1.5">
		{#each ideas.slice(0, 3) as idea (idea)}
			<Suggestion suggestion={idea} size="default" class="justify-between">
				{idea}
				<ArrowRight class="text-muted-foreground" aria-hidden="true" />
			</Suggestion>
		{/each}
	</Suggestions>
{/snippet}

{#snippet longText()}
	<Suggestions label="A long suggestion">
		<Suggestion suggestion={long} />
	</Suggestions>
{/snippet}

{#snippet rest()}<Suggestion suggestion="Plan next week" />{/snippet}
<!-- The part's own focus class, held on so the ring can be seen at rest. -->
{#snippet focused()}
	<Suggestion suggestion="Plan next week" class="shadow-(--ring-focus)!" />
{/snippet}
{#snippet disabled()}<Suggestion suggestion="Plan next week" disabled />{/snippet}

<div class="flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(
				wrapped,
				"In a row",
				"The row wraps, so every one can be seen. Click one and it fills the box.",
			)}
			{@render row(stacked, "In a column", "It suits an empty chat, where there's room to read.")}
			{@render row(longText, "Long text", "The words wrap. They never run off the screen.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(rest, "Rest", "Hover it, press it or tab to it.")}
			{@render row(focused, "Focused", "Every button has the same ring.")}
			{@render row(disabled, "Disabled", "The agent is still busy with the last one.")}
		</ul>
	</section>
</div>
