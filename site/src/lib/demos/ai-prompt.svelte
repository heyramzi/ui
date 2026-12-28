<script lang="ts">
	import type { Snippet } from "svelte";
	import { FileText, Paperclip, X } from "phosphor-svelte";
	import {
		PromptInput,
		PromptInputBody,
		PromptInputTextarea,
		PromptInputToolbar,
		PromptInputSubmit,
		type PromptInputStatus,
	} from "@heyramzi/ui/ai/prompt-input";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import * as Attachment from "@heyramzi/ui/shadcn/attachment";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { Kbd } from "@heyramzi/ui/shadcn/kbd";

	const LONG =
		"Write the follow-up for the Northwind call. They liked the new menu and the painted sign, but they worry about the budget. Offer to split the work in two: the menu now, the sign in spring. Keep it under 150 words, and don't mention the discount until they ask. Then add the 3 dates we have left in March and ask which one suits them.";

	let value = $state("");
	let status = $state<PromptInputStatus>("ready");
	let timers: ReturnType<typeof setTimeout>[] = [];

	function send(text: string) {
		if (!text.trim()) return;
		value = "";
		status = "submitted";
		timers = [
			setTimeout(() => (status = "streaming"), 400),
			setTimeout(() => (status = "ready"), 2000),
		];
	}

	function stop() {
		timers.forEach(clearTimeout);
		status = "ready";
	}

	let line = $state("Who still owes us a reply?");
	let long = $state(LONG);
	let draft = $state("Dear Anna,\n\nThe first moodboard is ready.");
	let branded = $state("When is my next delivery?");

	let files = $state(["Northwind brief.pdf"]);
	let question = $state("What did they ask for in this brief?");
	let picker = $state<HTMLInputElement | null>(null);
	let attachButton = $state<HTMLElement | null>(null);

	function attach(event: Event & { currentTarget: HTMLInputElement }) {
		for (const { name } of event.currentTarget.files ?? []) {
			if (!files.includes(name)) files.push(name);
		}
		// Emptied, so the same file can be picked again after it's removed.
		event.currentTarget.value = "";
	}

	function remove(name: string) {
		files = files.filter((file) => file !== name);
		attachButton?.focus();
	}

	let unsent = $state("Send the new quote to Northwind.");
	let failure = $state<string | null>("It wasn't sent. Check your connection, then send it again.");
	let resending = $state(false);

	/** The words leave the box only once they've been sent. */
	async function resend() {
		failure = null;
		resending = true;
		await new Promise((resolve) => setTimeout(resolve, 1200));
		resending = false;
		unsent = "";
	}
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid items-center gap-x-8 gap-y-3 @2xl:grid-cols-[22rem_minmax(0,1fr)]">
		<div class="w-full max-w-88 min-w-0">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet hint()}
	<span class="px-1 text-xs text-muted-foreground">Enter to send</span>
{/snippet}

{#snippet live()}
	<PromptInput onSubmit={send}>
		<PromptInputBody>
			<PromptInputTextarea bind:value placeholder="Ask about a client or a project" />
			<PromptInputToolbar>
				{@render hint()}
				<PromptInputSubmit {status} onStop={stop} disabled={status === "ready" && !value.trim()} />
			</PromptInputToolbar>
		</PromptInputBody>
	</PromptInput>
{/snippet}

{#snippet oneLine()}
	<PromptInput onSubmit={() => void (line = "")}>
		<PromptInputBody class="flex-row items-end">
			<PromptInputTextarea label="Short question" placeholder="Ask a question" bind:value={line} />
			<PromptInputSubmit class="m-1.5" submitLabel="Send the question" disabled={!line.trim()} />
		</PromptInputBody>
	</PromptInput>
{/snippet}

{#snippet withFiles()}
	<PromptInput
		onSubmit={() => {
			question = "";
			files = [];
		}}
	>
		<PromptInputBody>
			{#if files.length}
				<ul class="flex flex-col gap-1.5 p-2 pb-0" aria-label="Attached files">
					{#each files as file (file)}
						<li>
							<Attachment.Root size="xs" class="w-full">
								<Attachment.Media><FileText aria-hidden="true" /></Attachment.Media>
								<Attachment.Content><Attachment.Title>{file}</Attachment.Title></Attachment.Content>
								<Attachment.Actions>
									<Attachment.Action aria-label="Remove {file}" onclick={() => remove(file)}>
										<X aria-hidden="true" />
									</Attachment.Action>
								</Attachment.Actions>
							</Attachment.Root>
						</li>
					{/each}
				</ul>
			{/if}
			<PromptInputTextarea
				label="Question about the files"
				placeholder="Ask about these files"
				bind:value={question}
			/>
			<PromptInputToolbar>
				<Button
					bind:ref={attachButton}
					variant="ghost"
					icon
					aria-label="Attach a file"
					onclick={() => picker?.click()}
				>
					<Paperclip aria-hidden="true" />
				</Button>
				<PromptInputSubmit
					submitLabel="Send with the files"
					disabled={!question.trim() && !files.length}
				/>
			</PromptInputToolbar>
		</PromptInputBody>
		<input bind:this={picker} type="file" multiple hidden onchange={attach} />
	</PromptInput>
{/snippet}

{#snippet longText()}
	<PromptInput onSubmit={() => void (long = "")}>
		<PromptInputBody>
			<PromptInputTextarea label="Long request" bind:value={long} />
			<PromptInputToolbar>
				{@render hint()}
				<PromptInputSubmit submitLabel="Send the request" disabled={!long.trim()} />
			</PromptInputToolbar>
		</PromptInputBody>
	</PromptInput>
{/snippet}

{#snippet letter()}
	<PromptInput onSubmit={() => void (draft = "")}>
		<PromptInputBody>
			<PromptInputTextarea label="Letter" enterSubmits={false} bind:value={draft} />
			<PromptInputToolbar>
				<span class="flex items-center gap-1.5 px-1 text-xs text-muted-foreground">
					<Kbd size="sm">⌘↵</Kbd> to send
				</span>
				<PromptInputSubmit submitLabel="Send the letter" disabled={!draft.trim()} />
			</PromptInputToolbar>
		</PromptInputBody>
	</PromptInput>
{/snippet}

{#snippet brand()}
	<PromptInput accent="var(--color-cat-blue)" onSubmit={() => void (branded = "")}>
		<PromptInputBody>
			<PromptInputTextarea label="Question from a client" bind:value={branded} />
			<PromptInputToolbar class="justify-end">
				<PromptInputSubmit submitLabel="Send as a client" disabled={!branded.trim()} />
			</PromptInputToolbar>
		</PromptInputBody>
	</PromptInput>
{/snippet}

<!-- One box held in one state. Each has its own name, so a screen reader can tell them apart. -->
{#snippet held(
	label: string,
	text: string,
	{
		status = "ready",
		disabled = false,
		look = "",
	}: { status?: PromptInputStatus; disabled?: boolean; look?: string } = {},
)}
	<PromptInput class={look}>
		<PromptInputBody>
			<PromptInputTextarea
				{label}
				{disabled}
				placeholder="Ask about a client or a project"
				value={text}
			/>
			<PromptInputToolbar>
				{@render hint()}
				<PromptInputSubmit
					{status}
					submitLabel="Send, {label}"
					stopLabel="Stop, {label}"
					disabled={disabled || (status === "ready" && !text)}
				/>
			</PromptInputToolbar>
		</PromptInputBody>
	</PromptInput>
{/snippet}

{#snippet empty()}{@render held("empty box", "")}{/snippet}
{#snippet filled()}{@render held("filled box", "Which invoices are late?")}{/snippet}
<!-- The box's own focus classes, held on so the ring can be seen at rest. -->
{#snippet focused()}
	{@render held("focused box", "Which invoices are late?", {
		look: "border-ring shadow-(--ring-focus)! outline-2! -outline-offset-1 outline-ring outline-solid",
	})}
{/snippet}
{#snippet waiting()}{@render held("waiting box", "", { status: "submitted" })}{/snippet}
{#snippet answering()}
	{@render held("answering box", "And which ones are due on Friday?", { status: "streaming" })}
{/snippet}
{#snippet disabled()}
	{@render held("disabled box", "Which invoices are late?", { disabled: true })}
{/snippet}

{#snippet failed()}
	<PromptInput error={failure} onSubmit={resend}>
		<PromptInputBody>
			<PromptInputTextarea label="Unsent message" bind:value={unsent} />
			<PromptInputToolbar>
				{@render hint()}
				<PromptInputSubmit
					status={resending ? "submitted" : failure ? "error" : "ready"}
					submitLabel="Send it again"
					stopLabel="Stop sending"
					onStop={() => {}}
					disabled={!resending && !unsent.trim()}
				/>
			</PromptInputToolbar>
		</PromptInputBody>
	</PromptInput>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(
				live,
				"Full box",
				"Write and press Enter. The reply takes 2 seconds, and you can stop it.",
			)}
			{@render row(
				oneLine,
				"One line",
				"The button sits beside the text when nothing else needs room.",
			)}
			{@render row(
				withFiles,
				"With files",
				"The files sit above the words. You can send them alone.",
			)}
			{@render row(
				longText,
				"Long text",
				"The box grows as you type. After about 8 lines it scrolls.",
			)}
			{@render row(
				letter,
				"Enter adds a line",
				"It suits longer messages. Command and Enter still sends.",
			)}
			{@render row(
				brand,
				"Your client's colour",
				"Click in the box. The ring takes the accent you pass.",
			)}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(empty, "Empty", "There's nothing to send yet, so the button is off.")}
			{@render row(filled, "Ready", "The button turns on with the first word.")}
			{@render row(focused, "Focused", "The ring goes round the whole box.")}
			{@render row(waiting, "Waiting", "The message left. No word of the reply has arrived.")}
			{@render row(
				answering,
				"Answering",
				"The button stops the reply. You can write the next message, but Enter waits.",
			)}
			{@render row(failed, "Failed", "The words stay in the box. Send them again and it works.")}
			{@render row(disabled, "Disabled", "The agent can't take a message right now.")}
		</ul>
	</section>
</div>
