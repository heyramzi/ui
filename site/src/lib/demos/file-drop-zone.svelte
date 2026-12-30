<script lang="ts">
	import { onMount, type Snippet } from "svelte";
	import { ArrowsClockwise, CheckCircle, FilePdf, Warning, X } from "phosphor-svelte";
	import { FileDropZone } from "@heyramzi/ui/components/file-drop-zone";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import * as Attachment from "@heyramzi/ui/shadcn/attachment";
	import { FieldError } from "@heyramzi/ui/shadcn/field";
	import { Progress } from "@heyramzi/ui/shadcn/progress";

	const MB = 1024 * 1024;

	// The component speaks French until `labels` says otherwise.
	const labels = {
		title: "Drop your files here",
		subtitle: "or click to choose them",
		dragging: "Let go to add them",
		hint: "PDF, images or CSV, 10 MB each",
		remove: (name: string) => `Remove ${name}`,
		tooLarge: (name: string) => `${name} is over 10 MB`,
		wrongType: (name: string) => `${name} isn't a PDF, an image or a CSV`,
		tooMany: (max: number) => (max === 1 ? "One file at a time" : `${max} files at most`),
	};
	const one = { ...labels, title: "Drop the invoice here", subtitle: "or click to choose it" };
	const limits = {
		accept: ".pdf,image/*,.csv",
		maxFileSize: 10 * MB,
		labels,
		locale: "en-US",
	};

	const file = (name: string, size: number, type = "application/pdf") =>
		new File([new Uint8Array(size)], name, { type, lastModified: 1 });

	let several = $state<File[]>([]);
	let single = $state<File[]>([]);
	let french = $state<File[]>([]);
	let chosen = $state([
		file("Invoice March 2026, Harbour Coffee, final version.pdf", 1.4 * MB),
		file("expenses.csv", 18 * 1024, "text/csv"),
	]);
	let taken = $state([file("invoice-march.pdf", 0.3 * MB)]);

	onMount(async () => {
		const photo = await (await fetch("/demos/desk.webp")).blob();
		chosen = [...chosen, new File([photo], "desk.webp", { type: "image/webp" })];
	});

	/** Plays a file over the zone, so a state that needs a hand can be seen at rest. */
	const play =
		(events: string[], ...files: File[]) =>
		(node: HTMLElement) => {
			const zone = node.querySelector('[data-slot="file-drop-zone-target"]');
			const dataTransfer = new DataTransfer();
			for (const item of files) dataTransfer.items.add(item);
			for (const type of events)
				zone?.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer }));
		};

	// Your page sends the files. It takes them out of the zone and draws each one as it goes.
	type Upload = { name: string; done: number; state: "uploading" | "error" | "done" };
	const going: Upload = { name: "contract-signed.pdf", done: 64, state: "uploading" };
	let failed = $state<Upload>({ name: "photo-day.pdf", done: 0, state: "error" });
	let timer: ReturnType<typeof setInterval> | undefined;
	onMount(() => () => clearInterval(timer));

	function fail() {
		clearInterval(timer);
		failed = { ...failed, done: 0, state: "error" };
	}

	function retry() {
		clearInterval(timer);
		failed = { ...failed, done: 0, state: "uploading" };
		timer = setInterval(() => {
			failed.done = Math.min(100, failed.done + 10);
			if (failed.done < 100) return;
			failed.state = "done";
			clearInterval(timer);
		}, 200);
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

{#snippet upload({ name, done, state }: Upload, action?: Snippet)}
	<Attachment.Root {state} class="mt-2 w-full">
		<Attachment.Media>
			{#if state === "error"}
				<Warning aria-hidden="true" />
			{:else if state === "done"}
				<CheckCircle aria-hidden="true" class="text-success" />
			{:else}
				<FilePdf aria-hidden="true" />
			{/if}
		</Attachment.Media>
		<Attachment.Content>
			<Attachment.Title title={name}>{name}</Attachment.Title>
			{#if state === "uploading"}
				<Progress value={done} size="sm" class="mt-2" aria-label="Sending {name}" />
			{:else if state === "error"}
				<FieldError class="text-xs">The connection dropped.</FieldError>
			{:else}
				<Attachment.Description role="status">Sent</Attachment.Description>
			{/if}
		</Attachment.Content>
		{#if action}<Attachment.Actions>{@render action()}</Attachment.Actions>{/if}
	</Attachment.Root>
{/snippet}

{#snippet many()}
	<FileDropZone
		name="receipts"
		multiple
		maxFiles={4}
		capturePaste
		{...limits}
		bind:files={several}
	/>
{/snippet}

{#snippet only()}
	<FileDropZone name="invoice" {...limits} labels={one} bind:files={single} />
{/snippet}

{#snippet plain()}
	<FileDropZone name="justificatif" accept=".pdf" maxFileSize={10 * MB} bind:files={french} />
{/snippet}

{#snippet over()}
	<div {@attach play(["dragenter"], file("receipt.pdf", 10))}>
		<FileDropZone multiple {...limits} />
	</div>
{/snippet}

<!-- The part's own focus shadow, held on so the ring can be seen at rest. -->
{#snippet focused()}
	<FileDropZone
		multiple
		{...limits}
		class="[&>label]:border-ring! [&>label]:shadow-(--ring-focus)! [&>label]:outline-2 [&>label]:-outline-offset-1 [&>label]:outline-ring [&>label]:outline-solid"
	/>
{/snippet}

{#snippet list()}
	<FileDropZone multiple {...limits} bind:files={chosen} />
{/snippet}

{#snippet full()}
	<FileDropZone {...limits} labels={one} bind:files={taken} />
{/snippet}

{#snippet refused()}
	<div {@attach play(["dragenter", "drop"], file("holiday.mov", 10, "video/quicktime"))}>
		<FileDropZone multiple {...limits} />
	</div>
{/snippet}

{#snippet again()}
	{const down = $derived(failed.state === "error")}
	<!-- One button all along, so the focus stays on it. -->
	<Attachment.Action
		aria-label={
			down
				? `Send ${failed.name} again`
				: `${failed.state === "done" ? "Remove" : "Stop sending"} ${failed.name}`
		}
		onclick={down ? retry : fail}
	>
		{#if down}<ArrowsClockwise aria-hidden="true" />{:else}<X aria-hidden="true" />{/if}
	</Attachment.Action>
{/snippet}

{#snippet sending()}
	<FileDropZone multiple {...limits} disabled />
	{@render upload(going)}
{/snippet}

{#snippet broken()}
	<FileDropZone multiple {...limits} />
	{@render upload(failed, again)}
{/snippet}

{#snippet disabled()}
	<FileDropZone multiple {...limits} disabled />
{/snippet}

<div class="@container flex w-full max-w-3xl flex-col gap-12">
	<section class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-8">
			{@render row(
				many,
				"Several files",
				"People drop them, choose them or paste them. Try a photo.",
			)}
			{@render row(only, "One file", "The file takes the place of the box once it's in.")}
			{@render row(plain, "In French", "It speaks French until you give it your own words.")}
		</ul>
	</section>

	<section class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-8">
			{@render row(over, "A file over it", "The edge turns solid and the words say to let go.")}
			{@render row(
				focused,
				"Focused",
				"The ring shows where you are. Enter opens the file picker.",
			)}
			{@render row(list, "Files chosen", "Each one has its size and a button to take it out.")}
			{@render row(full, "One file chosen", "Drop another one on it to replace it.")}
			{@render row(refused, "Refused", "The message names the file and says what's wrong with it.")}
			{@render row(sending, "Sending", "Your page draws the bar. The box waits until it's over.")}
			{@render row(broken, "Failed", "It says why, and a button sends the file again.")}
			{@render row(disabled, "Disabled", "It can't take a file right now.")}
		</ul>
	</section>
</div>
