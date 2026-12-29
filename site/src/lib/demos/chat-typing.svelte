<script lang="ts">
	import type { Snippet } from "svelte";
	import { TypingDots } from "@heyramzi/ui/ai/typing-dots";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Button } from "@heyramzi/ui/shadcn/button";

	let thinking = $state(true);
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

{#snippet words()}
	<TypingDots label="Thinking" />
{/snippet}

{#snippet person()}
	<p class="flex items-center gap-2 text-muted-foreground">Ada is typing <TypingDots /></p>
{/snippet}

{#snippet button()}
	<Button aria-disabled="true">
		<span class="sr-only">Sending</span>
		<TypingDots />
	</Button>
{/snippet}

{#snippet size()}
	<div class="flex items-center gap-5">
		{#each [3, 4, 8] as px (px)}<TypingDots size={px} />{/each}
	</div>
{/snippet}

{#snippet answer()}
	<div class="flex flex-col items-start gap-3">
		<!-- The status stays on the page, so a screen reader hears what lands in it. -->
		<p role="status" class="flex min-h-5 items-center gap-2">
			{#if thinking}
				Thinking <TypingDots />
			{:else}
				Halden Studio paid the invoice on 3 December.
			{/if}
		</p>
		<Button variant="outline" size="sm" onclick={() => (thinking = !thinking)}>
			{thinking ? "Show the answer" : "Ask again"}
		</Button>
	</div>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(words, "With words", "A screen reader says the words. The dots stay silent.")}
			{@render row(
				person,
				"Someone is typing",
				"The dots say nothing alone, so a name goes beside them.",
			)}
			{@render row(button, "In a button", "The button is named Sending while the message leaves.")}
			{@render row(size, "Sizes", "The dots take the size and the colour you give them.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(
				answer,
				"Answer",
				"The dots leave when the answer lands, and a screen reader says it.",
			)}
		</ul>
	</section>
</div>
