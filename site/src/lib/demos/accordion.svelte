<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import * as Accordion from "@heyramzi/ui/shadcn/accordion";
	import { Minus } from "phosphor-svelte";

	const questions = [
		{
			id: "time",
			question: "How long does a brand project take?",
			answer: "Six weeks for most clients. We spend the first two on research.",
		},
		{
			id: "rounds",
			question: "How many rounds of changes do I get?",
			answer: "Three. We agree on a price before we start a fourth.",
		},
		{
			id: "files",
			question: "Do I own the files?",
			answer: "Yes. You get every source file on the day you pay the last invoice.",
		},
	];

	const settings = [
		{
			id: "reminders",
			title: "Invoice reminders",
			body: "We email the client 3 days before the due date and 7 days after.",
		},
		{
			id: "report",
			title: "Weekly report",
			body: "Each project lead gets the hours and the budget on Monday morning.",
		},
		{
			id: "access",
			title: "Client access",
			body: "Clients see tasks, files and invoices. They never see your hours.",
		},
	];
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid items-start gap-x-8 gap-y-3 @2xl:grid-cols-[24rem_minmax(0,1fr)]">
		<div class="w-full max-w-96 min-w-0">{@render part()}</div>
		<div class="text-sm @2xl:pt-4">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet single()}
	<Accordion.Root type="single" value="time">
		{#each questions as { id, question, answer } (id)}
			<Accordion.Item value={id}>
				<Accordion.Trigger>{question}</Accordion.Trigger>
				<Accordion.Content>{answer}</Accordion.Content>
			</Accordion.Item>
		{/each}
	</Accordion.Root>
{/snippet}

{#snippet multiple()}
	<Accordion.Root type="multiple" value={["reminders", "report"]}>
		{#each settings as { id, title, body } (id)}
			<Accordion.Item value={id}>
				<Accordion.Trigger>{title}</Accordion.Trigger>
				<Accordion.Content class="text-muted-foreground">{body}</Accordion.Content>
			</Accordion.Item>
		{/each}
	</Accordion.Root>
{/snippet}

{#snippet longQuestion()}
	<Accordion.Root type="single">
		<Accordion.Item value="pause">
			<Accordion.Trigger>
				What happens to the price and the dates if we need to pause the project for a month?
			</Accordion.Trigger>
			<Accordion.Content>
				The price stays the same. We give you new dates the day you come back.
			</Accordion.Content>
		</Accordion.Item>
	</Accordion.Root>
{/snippet}

{#snippet longAnswer()}
	<Accordion.Root type="single" value="price">
		<Accordion.Item value="price">
			<Accordion.Trigger>What does the price include?</Accordion.Trigger>
			<Accordion.Content>
				<p>
					It covers the research, the logo, the colours, the type and a guide your team can follow.
					It also covers three rounds of changes and the files for print and screen.
				</p>
				<p>
					Printing isn't in it, because the shop bills you for that. We send your files to two shops
					we trust and you pick the quote you like.
				</p>
				<p>
					Photos are extra. A half day with our photographer costs €600.
					<a href="#accordion-answers" class="underline underline-offset-3">See what you get.</a>
				</p>
			</Accordion.Content>
		</Accordion.Item>
	</Accordion.Root>
{/snippet}

{#snippet disabled()}
	<Accordion.Root type="single">
		<Accordion.Item value="brief">
			<Accordion.Trigger>Brief</Accordion.Trigger>
			<Accordion.Content>Camille approved it on 4 March.</Accordion.Content>
		</Accordion.Item>
		<Accordion.Item value="files" disabled>
			<Accordion.Trigger>Final files</Accordion.Trigger>
			<Accordion.Content>They're ready to download.</Accordion.Content>
		</Accordion.Item>
	</Accordion.Root>
{/snippet}

<!-- Two minus signs, one of them stood up. It lies down when the item opens. The slot name gives
     the icon the caret's size, colour and place. -->
{#snippet plusIcon()}
	<span data-slot="accordion-trigger-icon" class="grid shrink-0" aria-hidden="true">
		<Minus aria-hidden="true" class="col-start-1 row-start-1 size-full" />
		<Minus
			aria-hidden="true"
			class="col-start-1 row-start-1 size-full rotate-90 transition-transform duration-(--duration-fast) ease-(--ease-smooth-out) group-aria-expanded/accordion-trigger:rotate-0 motion-reduce:transition-none"
		/>
	</span>
{/snippet}

{#snippet caret()}
	<Accordion.Root type="single">
		<Accordion.Item value="start">
			<Accordion.Trigger>When can you start?</Accordion.Trigger>
			<Accordion.Content>Two weeks after you sign.</Accordion.Content>
		</Accordion.Item>
	</Accordion.Root>
{/snippet}

{#snippet plus()}
	<Accordion.Root type="single">
		<Accordion.Item value="start">
			<Accordion.Trigger indicator={plusIcon}>When can you start?</Accordion.Trigger>
			<Accordion.Content>Two weeks after you sign.</Accordion.Content>
		</Accordion.Item>
	</Accordion.Root>
{/snippet}

{#snippet folded()}
	<Accordion.Root type="single">
		{#each questions.slice(0, 2) as { id, question, answer } (id)}
			<Accordion.Item value={id}>
				<Accordion.Trigger>{question}</Accordion.Trigger>
				<Accordion.Content>{answer}</Accordion.Content>
			</Accordion.Item>
		{/each}
	</Accordion.Root>
{/snippet}

{#snippet open()}
	<div class="flex flex-col gap-1 text-sm @2xl:pt-4">
		<p class="font-medium">Before the kickoff call</p>
		<p>Send us your logo files and the names of three brands you like.</p>
	</div>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-3">
		<SectionHeader title="How many can open" />
		<ul class="flex flex-col gap-8">
			{@render row(
				single,
				"One at a time",
				"Opening one closes the one before. Use it for an FAQ.",
			)}
			{@render row(
				multiple,
				"Several at once",
				"Each one stays open until you close it. Use it for settings people compare.",
			)}
		</ul>
	</section>

	<section id="accordion-answers" class="flex flex-col gap-3">
		<SectionHeader title="Long text" />
		<ul class="flex flex-col gap-8">
			{@render row(longQuestion, "Long question", "The caret stays by the first line.")}
			{@render row(longAnswer, "Long answer", "It opens to any height. Nothing scrolls inside.")}
		</ul>
	</section>

	<section class="flex flex-col gap-3">
		<SectionHeader title="Disabled" />
		<ul class="flex flex-col gap-8">
			{@render row(disabled, "Disabled item", "It fades and can't open. Tab skips it.")}
		</ul>
	</section>

	<section class="flex flex-col gap-3">
		<SectionHeader title="Icon" />
		<ul class="flex flex-col gap-8">
			{@render row(caret, "Caret", "The default. It turns over when the item opens.")}
			{@render row(plus, "Plus", "Pass your own icon as indicator. This one turns into a minus.")}
		</ul>
	</section>

	<section class="flex flex-col gap-3">
		<SectionHeader title="Fold it or leave it open?" />
		<ul class="flex flex-col gap-8">
			{@render row(folded, "Accordion", "There are many answers and each reader wants one or two.")}
			{@render row(open, "Plain text", "Everyone has to read it, so don't make them click.")}
		</ul>
	</section>
</div>
