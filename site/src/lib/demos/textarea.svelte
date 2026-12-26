<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Field, FieldLabel, SimpleField } from "@heyramzi/ui/shadcn/field";
	import { Input } from "@heyramzi/ui/shadcn/input";
	import { Textarea } from "@heyramzi/ui/shadcn/textarea";

	const uid = $props.id();

	const limit = 120;

	let summary = $state("A new menu and shop sign for the spring opening.");
	let reason = $state("Late");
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

{#snippet grows()}
	<SimpleField label="Project brief" for="{uid}-brief">
		<Textarea
			id="{uid}-brief"
			autocomplete="off"
			value="A new menu and shop sign for the spring opening. The owner wants it warm and easy to read from the street."
		/>
	</SimpleField>
{/snippet}

{#snippet capped()}
	<SimpleField label="Meeting notes" for="{uid}-notes">
		<Textarea
			id="{uid}-notes"
			autocomplete="off"
			class="max-h-24"
			value={"Menu: two pages, no photos.\nSign: painted, not printed.\nOpening: the first Friday of spring.\nBudget: agreed on the call.\nNext: send three moodboards."}
		/>
	</SimpleField>
{/snippet}

{#snippet counted()}
	<SimpleField
		label="Summary for the client"
		for="{uid}-summary"
		description="{limit - summary.length} characters left"
	>
		<Textarea id="{uid}-summary" autocomplete="off" maxlength={limit} bind:value={summary} />
	</SimpleField>
{/snippet}

{#snippet placeholder()}
	<SimpleField label="Message" for="{uid}-empty">
		<Textarea id="{uid}-empty" autocomplete="off" placeholder="The first moodboard is ready." />
	</SimpleField>
{/snippet}

{#snippet filled()}
	<SimpleField label="Message" for="{uid}-filled">
		<Textarea id="{uid}-filled" autocomplete="off" value="The first moodboard is ready." />
	</SimpleField>
{/snippet}

<!-- The part's own focus classes, held on so the ring can be seen at rest. -->
{#snippet focused()}
	<SimpleField label="Message" for="{uid}-focused">
		<Textarea
			id="{uid}-focused"
			autocomplete="off"
			class="border-ring shadow-(--ring-focus)!"
			value="The first moodboard is ready."
		/>
	</SimpleField>
{/snippet}

{#snippet error()}
	<SimpleField
		label="Why is it late?"
		for="{uid}-error"
		error={reason.length < 10 ? "Write a full sentence, so the client understands." : undefined}
	>
		<Textarea id="{uid}-error" autocomplete="off" bind:value={reason} />
	</SimpleField>
{/snippet}

{#snippet errorFocused()}
	<SimpleField
		label="Why is it late?"
		for="{uid}-error-focused"
		error="Write a full sentence, so the client understands."
	>
		<Textarea
			id="{uid}-error-focused"
			autocomplete="off"
			class="shadow-(--ring-focus-error)!"
			value="Late"
		/>
	</SimpleField>
{/snippet}

{#snippet readOnly()}
	<SimpleField label="Approved quote" for="{uid}-readonly">
		<Textarea
			id="{uid}-readonly"
			autocomplete="off"
			readonly
			value="Menu, shop sign and two rounds of changes."
		/>
	</SimpleField>
{/snippet}

<!-- SimpleField can't fade its label, so this one is built from Field. -->
{#snippet disabled()}
	<Field class="gap-2" data-disabled="true">
		<FieldLabel for="{uid}-disabled">Reply to the client</FieldLabel>
		<Textarea
			id="{uid}-disabled"
			autocomplete="off"
			disabled
			value="Thanks, we'll start on Monday."
		/>
	</Field>
{/snippet}

{#snippet sentences()}
	<Textarea
		autocomplete="off"
		aria-label="Feedback"
		value="The sign is hard to read at night. Try a lighter colour."
	/>
{/snippet}

{#snippet oneLine()}
	<Input autocomplete="off" aria-label="Task name" value="Send the moodboard" />
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(grows, "Grows", "It starts at 2 lines and gets taller as you type.")}
			{@render row(capped, "Grows, then scrolls", "Set a max height when it shares a small panel.")}
			{@render row(counted, "With a limit", "The count shows what's left while you type.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(
				placeholder,
				"Placeholder",
				"An example of a good answer. It never replaces the label.",
			)}
			{@render row(filled, "Filled", "The text is stronger than a placeholder.")}
			{@render row(focused, "Focused", "The ring shows where you're typing.")}
			{@render row(error, "Error", "The message says how to fix it. Fix it here and it goes away.")}
			{@render row(errorFocused, "Error, focused", "The same ring, in red.")}
			{@render row(readOnly, "Read-only", "You can select and copy it. A form still sends it.")}
			{@render row(disabled, "Disabled", "It can't be used right now. A form doesn't send it.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="Textarea or input?" />
		<ul class="flex flex-col gap-8">
			{@render row(sentences, "Textarea", "The answer is a sentence or more.")}
			{@render row(oneLine, "Input", "The answer fits on one line.")}
		</ul>
	</section>
</div>
