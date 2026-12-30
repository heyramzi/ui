<script lang="ts">
	import { onMount, type Snippet } from "svelte";
	import {
		ArrowsClockwise,
		DownloadSimple,
		FileCsv,
		FilePdf,
		FileText,
		Warning,
		X,
	} from "phosphor-svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { SuccessCheck } from "@heyramzi/ui/components/success-check";
	import * as Attachment from "@heyramzi/ui/shadcn/attachment";
	import { Spinner } from "@heyramzi/ui/shadcn/spinner";

	const photos = [
		{ name: "workspace.png", meta: "PNG, 820 KB", src: "/demos/workspace.webp" },
		{ name: "desk-by-the-window.jpg", meta: "JPG, 1.1 MB", src: "/demos/desk.webp" },
		{ name: "office-after-the-move.jpg", meta: "JPG, 940 KB", src: "/demos/office.webp" },
		{ name: "office-before.jpg", meta: "JPG, 760 KB", src: "/demos/office-before.webp" },
	];
	const sizes = ["default", "sm", "xs"] as const;

	// Your page sends the file and says how far it is.
	type Upload = { done: number; state: "uploading" | "error" | "done" };
	let upload = $state<Upload>({ done: 0, state: "error" });
	let timer: ReturnType<typeof setInterval> | undefined;
	onMount(() => () => clearInterval(timer));

	const said = $derived(
		{ uploading: "Uploading", error: "The connection dropped", done: "PDF, 2.4 MB" }[upload.state],
	);

	function stop() {
		clearInterval(timer);
		upload = { done: 0, state: "error" };
	}

	function send() {
		clearInterval(timer);
		upload = { done: 0, state: "uploading" };
		timer = setInterval(() => {
			upload.done = Math.min(100, upload.done + 8);
			if (upload.done < 100) return;
			upload.state = "done";
			clearInterval(timer);
		}, 160);
	}
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="grid items-center gap-x-10 gap-y-3 @2xl:grid-cols-[22rem_minmax(0,1fr)]">
		<div class="w-full max-w-88 min-w-0">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet words(name: string, meta: string)}
	<Attachment.Content>
		<Attachment.Title title={name}>{name}</Attachment.Title>
		<Attachment.Description>{meta}</Attachment.Description>
	</Attachment.Content>
{/snippet}

{#snippet remove(name: string)}
	<Attachment.Actions>
		<Attachment.Action aria-label="Remove {name}"><X aria-hidden="true" /></Attachment.Action>
	</Attachment.Actions>
{/snippet}

{#snippet file()}
	<Attachment.Root class="w-full">
		<Attachment.Media><FilePdf aria-hidden="true" /></Attachment.Media>
		{@render words("quote-signed.pdf", "PDF, 240 KB")}
		{@render remove("quote-signed.pdf")}
	</Attachment.Root>
{/snippet}

{#snippet opens()}
	<Attachment.Root class="w-full">
		<Attachment.Media><FileCsv aria-hidden="true" /></Attachment.Media>
		{@render words("invoices-march.csv", "CSV, 18 KB")}
		<Attachment.Trigger aria-label="Open invoices-march.csv" />
		<Attachment.Actions>
			<Attachment.Action aria-label="Download invoices-march.csv">
				<DownloadSimple aria-hidden="true" />
			</Attachment.Action>
		</Attachment.Actions>
	</Attachment.Root>
{/snippet}

{#snippet image()}
	<Attachment.Root orientation="vertical">
		<Attachment.Media variant="image">
			<img src={photos[1].src} alt="A desk with a laptop beside a window" />
		</Attachment.Media>
		{@render words(photos[1].name, photos[1].meta)}
		<Attachment.Actions>
			<Attachment.Action aria-label="Remove {photos[1].name}">
				<X aria-hidden="true" />
			</Attachment.Action>
		</Attachment.Actions>
	</Attachment.Root>
{/snippet}

{#snippet group()}
	<Attachment.Group role="group" aria-label="4 photos">
		{#each photos as photo (photo.name)}
			<Attachment.Root orientation="vertical">
				<Attachment.Media variant="image"><img src={photo.src} alt="" /></Attachment.Media>
				{@render words(photo.name, photo.meta)}
				<Attachment.Trigger aria-label="Open {photo.name}" />
			</Attachment.Root>
		{/each}
	</Attachment.Group>
{/snippet}

{#snippet scale()}
	<div class="flex flex-col items-start gap-2">
		{#each sizes as size (size)}
			<Attachment.Root {size}>
				<Attachment.Media><FileText aria-hidden="true" /></Attachment.Media>
				<Attachment.Content>
					<Attachment.Title>notes-from-the-call.txt</Attachment.Title>
				</Attachment.Content>
				{@render remove("notes-from-the-call.txt")}
			</Attachment.Root>
		{/each}
	</div>
{/snippet}

{#snippet waiting()}
	<Attachment.Root state="idle" class="w-full">
		<Attachment.Media><FilePdf aria-hidden="true" /></Attachment.Media>
		{@render words("photo-release.pdf", "Waiting to be sent")}
		{@render remove("photo-release.pdf")}
	</Attachment.Root>
{/snippet}

{#snippet uploading()}
	<Attachment.Root state="uploading" class="w-full">
		<Attachment.Media><Spinner role={undefined} aria-hidden="true" /></Attachment.Media>
		{@render words("brand-guidelines.pdf", "Uploading, 64%")}
		<Attachment.Actions>
			<Attachment.Action aria-label="Stop uploading brand-guidelines.pdf">
				<X aria-hidden="true" />
			</Attachment.Action>
		</Attachment.Actions>
	</Attachment.Root>
{/snippet}

{#snippet processing()}
	<Attachment.Root state="processing" orientation="vertical">
		<Attachment.Media variant="image"><img src={photos[2].src} alt="" /></Attachment.Media>
		{@render words(photos[2].name, "Making a preview")}
	</Attachment.Root>
{/snippet}

{#snippet failed()}
	{const down = $derived(upload.state === "error")}
	<Attachment.Root state={upload.state} class="w-full">
		<Attachment.Media>
			{#if down}
				<Warning aria-hidden="true" />
			{:else if upload.state === "done"}
				<SuccessCheck class="size-5" />
			{:else}
				<Spinner role={undefined} aria-hidden="true" />
			{/if}
		</Attachment.Media>
		<Attachment.Content>
			<Attachment.Title title="contract-2026.pdf">contract-2026.pdf</Attachment.Title>
			<!-- The words are read out as they change. The figure isn't, or it would never stop. -->
			<Attachment.Description class="tabular-nums">
				<span role="status">{said}</span>{#if upload.state === "uploading"}
					<span aria-hidden="true">, {upload.done}%</span>
				{/if}
			</Attachment.Description>
		</Attachment.Content>
		<Attachment.Actions>
			<!-- One button all along, so the focus stays on it. -->
			<Attachment.Action
				aria-label={
					down
						? "Send contract-2026.pdf again"
						: `${upload.state === "done" ? "Remove" : "Stop uploading"} contract-2026.pdf`
				}
				onclick={down ? send : stop}
			>
				{#if down}<ArrowsClockwise aria-hidden="true" />{:else}<X aria-hidden="true" />{/if}
			</Attachment.Action>
		</Attachment.Actions>
	</Attachment.Root>
{/snippet}

{#snippet long()}
	<Attachment.Root class="w-full">
		<Attachment.Media><FilePdf aria-hidden="true" /></Attachment.Media>
		{@render words(
			"Invoice March 2026, Harbour Coffee, final version with the notes.pdf",
			"PDF, 1.4 MB",
		)}
		{@render remove("the Harbour Coffee invoice")}
	</Attachment.Root>
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(file, "A file", "It shows the name, the type and the size.")}
			{@render row(
				opens,
				"One that opens",
				"A click on the card opens it. The button downloads it.",
			)}
			{@render row(image, "A picture", "The picture is the card, with the name under it.")}
			{@render row(group, "Several", "They stay on one line, and you scroll sideways.")}
			{@render row(scale, "Sizes", "It comes in 3 sizes. The small ones fit in a message box.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(waiting, "Waiting", "The edge is dashed until the file goes.")}
			{@render row(uploading, "Uploading", "The name shimmers, and the button stops it.")}
			{@render row(processing, "Getting ready", "The picture stays faint until it can be opened.")}
			{@render row(failed, "Failed", "It says why. Press the arrow to send it again.")}
			{@render row(long, "A long name", "The name is cut, and it shows in full when you hover.")}
		</ul>
	</section>
</div>
