<script lang="ts">
	import type { Snippet } from "svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import * as AlertDialog from "@heyramzi/ui/shadcn/alert-dialog";
	import { Button, buttonVariants } from "@heyramzi/ui/shadcn/button";
	import { SimpleField } from "@heyramzi/ui/shadcn/field";
	import { Input } from "@heyramzi/ui/shadcn/input";

	const uid = $props.id();

	const terms = [
		"You lose the tasks, with their comments and their files.",
		"The client portals close. The links you sent stop working.",
		"We cancel the unpaid invoices. Paid ones stay in your accounts.",
		"Your team loses access at once.",
		"Your automations stop today.",
		"The time your team logged stays in the yearly report.",
		"Quotes your clients have not signed expire today.",
		"Signed contracts stay in your email. We don't keep them for you.",
		"The calendar stops sending meetings to your phone.",
		"Your forms close, with a short note for your visitors.",
		"Your web address goes back on sale after 90 days.",
		"Your plan ends today. We pay back the days you didn't use.",
		"Your templates go too. Save a copy first if you want to use them again.",
		"We keep a backup for 30 days. After that, nobody can bring it back.",
	];

	let typed = $state("");
	let sending = $state(false);
	let sendOpen = $state(false);

	function send() {
		sending = true;
		setTimeout(() => {
			sending = false;
			sendOpen = false;
		}, 2000);
	}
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

{#snippet question()}
	<AlertDialog.Root>
		<AlertDialog.Trigger class={buttonVariants({ variant: "outline" })}>
			Publish page
		</AlertDialog.Trigger>
		<AlertDialog.Content>
			<AlertDialog.Header>
				<AlertDialog.Title>Publish this page?</AlertDialog.Title>
				<AlertDialog.Description>
					The link works for everyone. You can take it down later.
				</AlertDialog.Description>
			</AlertDialog.Header>
			<AlertDialog.Footer>
				<AlertDialog.Cancel>Not yet</AlertDialog.Cancel>
				<AlertDialog.Action>Publish page</AlertDialog.Action>
			</AlertDialog.Footer>
		</AlertDialog.Content>
	</AlertDialog.Root>
{/snippet}

{#snippet destructive()}
	<AlertDialog.Root>
		<AlertDialog.Trigger class={buttonVariants({ variant: "outline" })}>
			Delete project
		</AlertDialog.Trigger>
		<AlertDialog.Content>
			<AlertDialog.Header>
				<AlertDialog.Title>Delete Atelier Morel?</AlertDialog.Title>
				<AlertDialog.Description>
					Its tasks, invoices and files go with it. You can't undo this.
				</AlertDialog.Description>
			</AlertDialog.Header>
			<AlertDialog.Footer>
				<AlertDialog.Cancel>Keep it</AlertDialog.Cancel>
				<AlertDialog.Action class={buttonVariants({ variant: "destructive" })}>
					Delete project
				</AlertDialog.Action>
			</AlertDialog.Footer>
		</AlertDialog.Content>
	</AlertDialog.Root>
{/snippet}

{#snippet band()}
	<AlertDialog.Root>
		<AlertDialog.Trigger class={buttonVariants({ variant: "outline" })}>
			Archive project
		</AlertDialog.Trigger>
		<AlertDialog.Content>
			<AlertDialog.Header>
				<AlertDialog.Title>Archive Atelier Morel?</AlertDialog.Title>
				<AlertDialog.Description>
					It leaves your board. You can bring it back from the archive.
				</AlertDialog.Description>
			</AlertDialog.Header>
			<AlertDialog.Footer band>
				<AlertDialog.Cancel>Keep it</AlertDialog.Cancel>
				<AlertDialog.Action>Archive project</AlertDialog.Action>
			</AlertDialog.Footer>
		</AlertDialog.Content>
	</AlertDialog.Root>
{/snippet}

{#snippet oneAnswer()}
	<AlertDialog.Root>
		<AlertDialog.Trigger class={buttonVariants({ variant: "outline" })}>
			Remove owner
		</AlertDialog.Trigger>
		<AlertDialog.Content>
			<AlertDialog.Header>
				<AlertDialog.Title>Ana Costa is the only owner</AlertDialog.Title>
				<AlertDialog.Description>
					Make somebody else an owner first. Then you can remove her.
				</AlertDialog.Description>
			</AlertDialog.Header>
			<AlertDialog.Footer>
				<AlertDialog.Cancel>Close</AlertDialog.Cancel>
			</AlertDialog.Footer>
		</AlertDialog.Content>
	</AlertDialog.Root>
{/snippet}

{#snippet long()}
	<AlertDialog.Root>
		<AlertDialog.Trigger class={buttonVariants({ variant: "outline" })}>
			Delete workspace
		</AlertDialog.Trigger>
		<AlertDialog.Content>
			<AlertDialog.Header>
				<AlertDialog.Title>
					Delete the workspace of Atelier Morel and Daughters, Printers in Brussels since 1954?
				</AlertDialog.Title>
				<AlertDialog.Description>Here is what goes, and what stays.</AlertDialog.Description>
			</AlertDialog.Header>
			<ul class="flex list-disc flex-col gap-3 ps-5 text-pretty">
				{#each terms as term (term)}<li>{term}</li>{/each}
			</ul>
			<AlertDialog.Footer band>
				<AlertDialog.Cancel>Keep it</AlertDialog.Cancel>
				<AlertDialog.Action class={buttonVariants({ variant: "destructive" })}>
					Delete workspace
				</AlertDialog.Action>
			</AlertDialog.Footer>
		</AlertDialog.Content>
	</AlertDialog.Root>
{/snippet}

{#snippet locked()}
	<AlertDialog.Root onOpenChange={() => (typed = "")}>
		<AlertDialog.Trigger class={buttonVariants({ variant: "outline" })}>
			Delete account
		</AlertDialog.Trigger>
		<AlertDialog.Content>
			<AlertDialog.Header>
				<AlertDialog.Title>Delete your account?</AlertDialog.Title>
				<AlertDialog.Description>You can't undo this.</AlertDialog.Description>
			</AlertDialog.Header>
			<SimpleField label="Type delete to confirm" for="{uid}-confirm">
				<Input id="{uid}-confirm" autocomplete="off" bind:value={typed} />
			</SimpleField>
			<AlertDialog.Footer>
				<AlertDialog.Cancel>Keep it</AlertDialog.Cancel>
				<AlertDialog.Action
					class={buttonVariants({ variant: "destructive" })}
					disabled={typed.trim() !== "delete"}
				>
					Delete account
				</AlertDialog.Action>
			</AlertDialog.Footer>
		</AlertDialog.Content>
	</AlertDialog.Root>
{/snippet}

{#snippet working()}
	<AlertDialog.Root bind:open={sendOpen}>
		<AlertDialog.Trigger class={buttonVariants({ variant: "outline" })}>
			Send invoice
		</AlertDialog.Trigger>
		<AlertDialog.Content>
			<AlertDialog.Header>
				<AlertDialog.Title>Send the invoice to Atelier Morel?</AlertDialog.Title>
				<AlertDialog.Description>
					They get it by email right away. It asks for €1,240.
				</AlertDialog.Description>
			</AlertDialog.Header>
			<AlertDialog.Footer>
				<AlertDialog.Cancel disabled={sending}>Not yet</AlertDialog.Cancel>
				<Button loading={sending} onclick={send}>Send invoice</Button>
			</AlertDialog.Footer>
		</AlertDialog.Content>
	</AlertDialog.Root>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(question, "Question", "The title asks it. The button says what happens next.")}
			{@render row(
				destructive,
				"Destructive",
				"The red button is for something you can't get back.",
			)}
			{@render row(band, "With a band", "A line and a grey band set the answers apart.")}
			{@render row(oneAnswer, "One answer", "It says why you can't go on, and what to do first.")}
			{@render row(long, "Long text", "It scrolls when it's taller than the window.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(locked, "Answer off", "The button works once you type the word.")}
			{@render row(working, "Working", "The button turns while it sends, then the dialog closes.")}
		</ul>
	</section>
</div>
