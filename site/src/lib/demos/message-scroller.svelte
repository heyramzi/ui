<script lang="ts">
	import { onMount, type Snippet } from "svelte";
	import { ChatCircle } from "phosphor-svelte";
	import { Response } from "@heyramzi/ui/ai/response";
	import { TypingDots } from "@heyramzi/ui/ai/typing-dots";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import * as Empty from "@heyramzi/ui/shadcn/empty";
	import * as Message from "@heyramzi/ui/shadcn/message";
	import * as MessageScroller from "@heyramzi/ui/shadcn/message-scroller";

	type Turn = { id: string; mine?: boolean; text: string; writing?: boolean };

	const history: Turn[] = [
		{ id: "h1", mine: true, text: "Did the sign maker get the logo?" },
		{ id: "h2", text: "Yes, on Tuesday. He asked for the dark one, as an SVG." },
		{ id: "h3", mine: true, text: "And the price?" },
		{ id: "h4", text: "It's 640 euros with the fitting. The quote is good until the 30th." },
		{ id: "h5", mine: true, text: "Is there a cheaper one?" },
		{ id: "h6", text: "Vinyl on the glass is 180 euros. It lasts about 3 years outside." },
	];
	const older: Turn[] = [
		{ id: "o1", mine: true, text: "Who makes the sign for the shop?" },
		{ id: "o2", text: "Atelier Morel, in Rennes. Julien runs it." },
		{ id: "o3", mine: true, text: "Can he fit it before the opening?" },
		{ id: "o4", text: "He can on the 12th, if the logo is there a week before." },
	];
	const REPLY =
		"Here's how they compare:\n\n1. The metal sign costs 640 euros and lasts 15 years.\n2. The vinyl costs 180 euros and lasts 3 years.\n\nOver 15 years you'd buy the vinyl 5 times, so the metal one is cheaper. It also takes the light better at night.";

	let live = $state<Turn[]>(history.slice(0, 4));
	let count = 0;
	let writer: ReturnType<typeof setInterval> | undefined;
	const busy = $derived(live.at(-1)?.writing ?? false);

	function ask() {
		if (busy) return;
		count += 1;
		live.push({ id: `q${count}`, mine: true, text: "Which one is cheaper in the end?" });
		const answer = $state<Turn>({ id: `a${count}`, text: "", writing: true });
		live.push(answer);
		let at = -12;
		writer = setInterval(() => {
			at += 3;
			answer.text = REPLY.slice(0, Math.max(0, at));
			if (at < REPLY.length) return;
			answer.writing = false;
			clearInterval(writer);
		}, 40);
	}

	let past = $state<Turn[]>(history);
	const allLoaded = $derived(past.length > history.length);

	// The button leaves once everything is there, so the focus moves to the thread.
	function showEarlier(event: MouseEvent & { currentTarget: HTMLElement }) {
		const viewport = event.currentTarget.closest<HTMLElement>("[role=region]");
		past = [...older, ...past];
		viewport?.focus({ preventScroll: true });
	}

	/** Scrolls a thread by hand, so the button can be seen at rest. */
	const scrollUp = (node: HTMLElement) => {
		const viewport = node.querySelector<HTMLElement>('[data-slot="message-scroller-viewport"]');
		const timer = setTimeout(() => viewport?.scrollTo({ top: 60 }), 300);
		return () => clearTimeout(timer);
	};

	onMount(() => () => clearInterval(writer));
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

{#snippet turns(list: Turn[])}
	{#each list as turn (turn.id)}
		<MessageScroller.Item messageId={turn.id}>
			<Message.Root align={turn.mine ? "end" : "start"}>
				<Message.Content>
					<span class="sr-only">{turn.mine ? "You" : "Assistant"} said:</span>
					<Message.Bubble variant={turn.mine ? "default" : "muted"}>
						<Message.BubbleContent>
							{#if turn.writing && !turn.text}
								<TypingDots label="" aria-label="The assistant is writing" class="h-5" />
							{:else}
								<Response content={turn.text} streaming={turn.writing} />
							{/if}
						</Message.BubbleContent>
					</Message.Bubble>
				</Message.Content>
			</Message.Root>
		</MessageScroller.Item>
	{/each}
{/snippet}

{#snippet thread(list: Turn[], name: string, top?: Snippet)}
	<MessageScroller.Root class="h-72 rounded-xl border">
		<MessageScroller.Viewport aria-label={name}>
			<!-- Above the messages and outside them: inside, it would count as the first one, and the
			     thread couldn't tell that earlier ones came in. -->
			{@render top?.()}
			<MessageScroller.Content class="gap-4 p-4">
				{@render turns(list)}
			</MessageScroller.Content>
		</MessageScroller.Viewport>
		<MessageScroller.Button />
	</MessageScroller.Root>
{/snippet}

{#snippet follows()}
	<MessageScroller.Provider autoScroll>
		{@render thread(live, "Chat about the sign")}
	</MessageScroller.Provider>
	<Button variant="outline" size="sm" class="mt-3" aria-disabled={busy} onclick={ask}>
		Ask a question
	</Button>
{/snippet}

{#snippet earlier()}
	<div class="flex min-h-11 items-end justify-center">
		{#if allLoaded}
			<p class="text-xs text-muted-foreground">This is the start of the chat.</p>
		{:else}
			<Button variant="ghost" size="sm" onclick={showEarlier}>Show earlier messages</Button>
		{/if}
	</div>
{/snippet}

{#snippet prepends()}
	<MessageScroller.Provider defaultScrollPosition="start">
		{@render thread(past, "Chat with earlier messages", earlier)}
	</MessageScroller.Provider>
{/snippet}

{#snippet up()}
	<div {@attach scrollUp}>
		<MessageScroller.Provider autoScroll>
			{@render thread(history, "Chat you scrolled up")}
		</MessageScroller.Provider>
	</div>
{/snippet}

{#snippet short()}
	<MessageScroller.Provider>
		{@render thread(history.slice(0, 2), "Short chat")}
	</MessageScroller.Provider>
{/snippet}

{#snippet empty()}
	<Empty.Root class="h-72 rounded-xl border border-solid">
		<Empty.Header>
			<Empty.Media variant="icon"><ChatCircle aria-hidden="true" /></Empty.Media>
			<Empty.Title>No messages yet</Empty.Title>
			<Empty.Description>Ask a question to start the chat.</Empty.Description>
		</Empty.Header>
	</Empty.Root>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-10">
			{@render row(
				follows,
				"It follows the answer",
				"The chat scrolls as the words arrive. Scroll up while it writes, and it leaves you there.",
			)}
			{@render row(
				prepends,
				"It loads earlier messages",
				"They come in above, and the message you were reading doesn't move.",
			)}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-10">
			{@render row(up, "Scrolled up", "A button takes you back to the last message.")}
			{@render row(short, "Short", "Everything fits, so there's nothing to scroll.")}
			{@render row(empty, "Empty", "Your page says how to start.")}
		</ul>
	</section>
</div>
