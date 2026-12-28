<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { TONE_CLASS } from "@heyramzi/ui/lib/tone.js";
	import * as Alert from "@heyramzi/ui/shadcn/alert";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { CheckCircle, Info, Warning, XCircle } from "phosphor-svelte";
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid items-center gap-x-8 gap-y-3 @2xl:grid-cols-[24rem_minmax(0,1fr)]">
		<div class="w-full max-w-96 min-w-0">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet note()}
	<Alert.Root role="status">
		<Info aria-hidden="true" />
		<Alert.Title>The kickoff call moved to Thursday</Alert.Title>
		<Alert.Description>Everyone has the new invite, at 10:00.</Alert.Description>
	</Alert.Root>
{/snippet}

{#snippet error()}
	<Alert.Root variant="destructive">
		<XCircle aria-hidden="true" />
		<Alert.Title>The bank declined your card</Alert.Title>
		<Alert.Description>You paid nothing, and your plan runs until 31 January.</Alert.Description>
	</Alert.Root>
{/snippet}

{#snippet warning()}
	<Alert.Root role="status" class={TONE_CLASS.warning}>
		<Warning aria-hidden="true" />
		<Alert.Title>The quote runs out on Friday</Alert.Title>
		<Alert.Description class="text-foreground">Julien hasn't opened it yet.</Alert.Description>
	</Alert.Root>
{/snippet}

{#snippet success()}
	<Alert.Root role="status" class={TONE_CLASS.success}>
		<CheckCircle aria-hidden="true" />
		<Alert.Title>Atelier Morel signed the contract</Alert.Title>
		<Alert.Description class="text-foreground">A copy is in both inboxes.</Alert.Description>
	</Alert.Root>
{/snippet}

{#snippet actions()}
	<Alert.Root variant="destructive">
		<XCircle aria-hidden="true" />
		<Alert.Title>We couldn't send 3 invoices</Alert.Title>
		<Alert.Description class="gap-3">
			<p>These clients have no email address.</p>
			<div class="flex flex-wrap gap-2">
				<Button size="sm" variant="outline" href="#alert-kinds">Add the addresses</Button>
				<Button size="sm" variant="ghost" href="#alert-kinds">Download as PDF</Button>
			</div>
		</Alert.Description>
	</Alert.Root>
{/snippet}

{#snippet titleOnly()}
	<Alert.Root role="status">
		<Info aria-hidden="true" />
		<Alert.Title>Your export is ready</Alert.Title>
	</Alert.Root>
{/snippet}

{#snippet textOnly()}
	<Alert.Root variant="destructive">
		<XCircle aria-hidden="true" />
		<Alert.Description>That code has run out. Ask for a new one.</Alert.Description>
	</Alert.Root>
{/snippet}

{#snippet noIcon()}
	<Alert.Root role="status">
		<Alert.Title>The studio closes from 24 December</Alert.Title>
		<Alert.Description>Messages get an answer from 4 January.</Alert.Description>
	</Alert.Root>
{/snippet}

{#snippet long()}
	<Alert.Root variant="destructive">
		<XCircle aria-hidden="true" />
		<Alert.Title>
			We couldn't save the changes to "Website redesign and brand guidelines for Atelier Morel"
		</Alert.Title>
		<Alert.Description>
			<p>
				The file atelier_morel_website_redesign_brand_guidelines_final_version_3.pdf is over 20 MB.
			</p>
			<p>Make it smaller, or <a href="#alert-states">share it as a link</a>.</p>
		</Alert.Description>
	</Alert.Root>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section id="alert-kinds" class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(note, "A note", "A screen reader waits its turn to say it.")}
			{@render row(error, "An error", "It says what went wrong. A screen reader says it at once.")}
			{@render row(warning, "A warning", "The triangle still says it when the colour is gone.")}
			{@render row(success, "Good news", "The tick says it worked, with or without the green.")}
			{@render row(
				actions,
				"With a way out",
				"The buttons sit under the text and wrap on a phone.",
			)}
		</ul>
	</section>

	<section id="alert-states" class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(titleOnly, "Only a title", "The icon sits on the middle of the line.")}
			{@render row(textOnly, "Only a text", "One sentence needs no title over it.")}
			{@render row(noIcon, "No icon", "The text moves to the edge.")}
			{@render row(
				long,
				"Long words",
				"Nothing is cut off. A long file name breaks to the next line.",
			)}
		</ul>
	</section>
</div>
