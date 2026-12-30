<script lang="ts">
	import { onMount, tick, type Snippet } from "svelte";
	import { FilePdf, ThumbsUp } from "phosphor-svelte";
	import { Response } from "@heyramzi/ui/ai/response";
	import { TypingDots } from "@heyramzi/ui/ai/typing-dots";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import * as Attachment from "@heyramzi/ui/shadcn/attachment";
	import * as Avatar from "@heyramzi/ui/shadcn/avatar";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import * as Message from "@heyramzi/ui/shadcn/message";

	const looks = [
		{ variant: "default", label: "Default" },
		{ variant: "secondary", label: "Secondary" },
		{ variant: "muted", label: "Muted" },
		{ variant: "tinted", label: "Tinted" },
		{ variant: "outline", label: "Outline" },
		{ variant: "destructive", label: "Destructive" },
		{ variant: "ghost", label: "Ghost" },
	] as const;

	const PLAN =
		"The sign needs **one file**: `logo-dark.svg`.\n\n1. Export it at 1:1\n2. Send it to the [sign maker](#message-kinds)\n\n```\nlogo-dark.svg  12 KB\n```";
	const REPLY =
		"The invoice went out on Monday. The client opened it twice, so I'd wait until Thursday before you send a reminder.";

	// The answer grows a few letters at a time, the way a model sends it.
	let written = $state(REPLY.length);
	let writer: ReturnType<typeof setInterval> | undefined;
	const writing = $derived(written < REPLY.length);

	function write() {
		clearInterval(writer);
		written = 0;
		writer = setInterval(() => {
			written = Math.min(REPLY.length, written + 3);
			if (!writing) clearInterval(writer);
		}, 40);
	}

	// Your page sends the message. The button keeps the focus while it tries again.
	let delivery = $state<"failed" | "sending" | "sent">("failed");
	let sender: ReturnType<typeof setTimeout> | undefined;
	let footer = $state<HTMLElement | null>(null);

	function retry() {
		delivery = "sending";
		sender = setTimeout(async () => {
			const held = footer?.contains(document.activeElement);
			delivery = "sent";
			await tick();
			if (held) footer?.focus();
		}, 1200);
	}

	onMount(() => () => {
		clearInterval(writer);
		clearTimeout(sender);
	});
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid items-center gap-x-10 gap-y-3 @2xl:grid-cols-[24rem_minmax(0,1fr)]">
		<div class="w-full max-w-96 min-w-0">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

<!-- The name is written beside the picture, so the picture itself stays silent. -->
{#snippet avatar(src: string, initials: string)}
	<Message.Avatar>
		<Avatar.Root>
			<Avatar.Image {src} alt="" />
			<Avatar.Fallback aria-hidden="true">{initials}</Avatar.Fallback>
		</Avatar.Root>
	</Message.Avatar>
{/snippet}

{#snippet theirs()}
	<Message.Root>
		{@render avatar("/avatars/02.png", "JM")}
		<Message.Content>
			<Message.Header>Julien Morel</Message.Header>
			<Message.Bubble variant="muted">
				<Message.BubbleContent>The sign maker needs the logo by Thursday.</Message.BubbleContent>
			</Message.Bubble>
		</Message.Content>
	</Message.Root>
{/snippet}

{#snippet yours()}
	<Message.Root align="end">
		{@render avatar("/avatars/10.png", "AO")}
		<Message.Content>
			<span class="sr-only">You said:</span>
			<Message.Bubble>
				<Message.BubbleContent>
					It's in the project folder, as SVG and PDF. Use the dark one on the glass door.
				</Message.BubbleContent>
			</Message.Bubble>
			<Message.Footer>Read at 10:42</Message.Footer>
		</Message.Content>
	</Message.Root>
{/snippet}

{#snippet several()}
	<Message.Root>
		{@render avatar("/avatars/02.png", "JM")}
		<Message.Content>
			<Message.Header>Julien Morel</Message.Header>
			<Message.BubbleGroup>
				<Message.Bubble variant="muted">
					<Message.BubbleContent>Found it, thank you.</Message.BubbleContent>
				</Message.Bubble>
				<Message.Bubble variant="muted">
					<Message.BubbleContent>I'll send it to the sign maker tonight.</Message.BubbleContent>
					<Message.BubbleReactions role="img" aria-label="Ada liked this">
						<ThumbsUp weight="fill" class="size-3.5" aria-hidden="true" />
					</Message.BubbleReactions>
				</Message.Bubble>
			</Message.BubbleGroup>
		</Message.Content>
	</Message.Root>
{/snippet}

{#snippet answer()}
	<Message.Root>
		<Message.Content>
			<span class="sr-only">Assistant said:</span>
			<Message.Bubble variant="ghost">
				<Message.BubbleContent><Response content={PLAN} /></Message.BubbleContent>
			</Message.Bubble>
		</Message.Content>
	</Message.Root>
{/snippet}

{#snippet withFile()}
	<Message.Root align="end">
		<Message.Content>
			<span class="sr-only">You said:</span>
			<Attachment.Root>
				<Attachment.Media><FilePdf aria-hidden="true" /></Attachment.Media>
				<Attachment.Content>
					<Attachment.Title>quote-signed.pdf</Attachment.Title>
					<Attachment.Description>PDF, 240 KB</Attachment.Description>
				</Attachment.Content>
			</Attachment.Root>
			<Message.Bubble>
				<Message.BubbleContent>Here's the signed quote.</Message.BubbleContent>
			</Message.Bubble>
		</Message.Content>
	</Message.Root>
{/snippet}

{#snippet pressable()}
	<Message.Root align="end">
		<Message.Content>
			<Message.Bubble variant="outline">
				<Message.BubbleContent>
					{#snippet child({ props })}
						<a href="#message-states" {...props}>Which file does the sign maker need?</a>
					{/snippet}
				</Message.BubbleContent>
			</Message.Bubble>
		</Message.Content>
	</Message.Root>
{/snippet}

{#snippet variants()}
	<div class="flex flex-wrap items-center gap-2">
		{#each looks as { variant, label } (variant)}
			<Message.Bubble {variant}>
				<Message.BubbleContent>{label}</Message.BubbleContent>
			</Message.Bubble>
		{/each}
	</div>
{/snippet}

{#snippet long()}
	<Message.Root align="end">
		<Message.Content>
			<span class="sr-only">You said:</span>
			<Message.Bubble>
				<Message.BubbleContent>
					<Response
						content={
							"Can you check the export? It stops at `row 412` every time I run it for the March invoices, and the total at the bottom is 38 euros short.\n\nThe file is here: [export-invoices-2026-03-final-v2_with-notes_and_totals.csv](#message-states)"
						}
					/>
				</Message.BubbleContent>
			</Message.Bubble>
		</Message.Content>
	</Message.Root>
{/snippet}

{#snippet typing()}
	<Message.Root>
		{@render avatar("/avatars/02.png", "JM")}
		<Message.Content>
			<Message.Bubble variant="muted">
				<Message.BubbleContent>
					<TypingDots label="" aria-label="Julien is typing" class="h-5.5" />
				</Message.BubbleContent>
			</Message.Bubble>
		</Message.Content>
	</Message.Root>
{/snippet}

{#snippet streaming()}
	<Message.Root>
		<Message.Content>
			<span class="sr-only">Assistant said:</span>
			<Message.Bubble variant="ghost">
				<!-- The hidden copy holds the height, so the page below stays where it is. -->
				<Message.BubbleContent class="grid *:col-start-1 *:row-start-1">
					<Response content={REPLY} class="invisible" aria-hidden="true" />
					<Response content={REPLY.slice(0, written)} streaming={writing} aria-busy={writing} />
				</Message.BubbleContent>
			</Message.Bubble>
			<Message.Footer>
				<Button variant="outline" size="sm" onclick={write}>Write it again</Button>
			</Message.Footer>
		</Message.Content>
	</Message.Root>
{/snippet}

{#snippet failed()}
	<Message.Root align="end">
		<Message.Content>
			<span class="sr-only">You said:</span>
			<Message.Bubble>
				<Message.BubbleContent>Can we move the call to Friday?</Message.BubbleContent>
			</Message.Bubble>
			<Message.Footer bind:ref={footer} tabindex={-1} class="min-h-7 gap-2 rounded-lg">
				<span role="status" class={delivery === "failed" ? "text-destructive-ink" : undefined}>
					{#if delivery === "failed"}
						This message wasn't sent.
					{:else if delivery === "sending"}
						Sending
					{:else}
						Sent
					{/if}
				</span>
				{#if delivery !== "sent"}
					<Button variant="outline" size="sm" loading={delivery === "sending"} onclick={retry}>
						Try again
					</Button>
				{/if}
			</Message.Footer>
		</Message.Content>
	</Message.Root>
{/snippet}

{#snippet refused()}
	<Message.Root>
		<Message.Content>
			<span class="sr-only">Assistant said:</span>
			<Message.Bubble variant="destructive">
				<Message.BubbleContent>
					I couldn't open the folder. Ask Julien to share it with you.
				</Message.BubbleContent>
			</Message.Bubble>
		</Message.Content>
	</Message.Root>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section id="message-kinds" class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-10">
			{@render row(theirs, "From someone else", "It sits on the left, under the person's name.")}
			{@render row(yours, "From you", "It sits on the right. The line under it says it was read.")}
			{@render row(several, "Several in a row", "The name and the picture show once.")}
			{@render row(answer, "An AI answer", "It has no box, so lists, links and code have room.")}
			{@render row(withFile, "With a file", "The file sits above the words that go with it.")}
			{@render row(pressable, "One you can press", "The whole bubble is the link or the button.")}
			{@render row(variants, "Looks", "Pick one per speaker and keep it for the whole chat.")}
		</ul>
	</section>

	<section id="message-states" class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-10">
			{@render row(long, "Long", "It wraps at 80% of the width, and a long file name breaks.")}
			{@render row(typing, "Typing", "Three dots show that the other person is writing.")}
			{@render row(streaming, "Being written", "A caret marks the end until the answer is done.")}
			{@render row(
				failed,
				"Not sent",
				"It says so under the message, and a button sends it again.",
			)}
			{@render row(refused, "Something went wrong", "A red bubble says what to do next.")}
		</ul>
	</section>
</div>
