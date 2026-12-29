<script lang="ts">
	import InlineEditor, {
		type InlineCommand,
		type InlineDoc,
		type InlineEditorApi,
	} from "@heyramzi/ui/editor/inline-editor";
	import { tick } from "svelte";
	import { RichRenderer } from "@heyramzi/ui/editor";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { Toggle } from "@heyramzi/ui/shadcn/toggle";
	import { ListBullets, ListChecks, TextB, TextItalic } from "phosphor-svelte";
	import { projectName, scopeNote } from "#lib/fixtures/brightwell-doc.js";

	type Field = "note" | "name" | "empty";

	const TOOLS: { command: InlineCommand; name: string; label: string; icon: typeof TextB }[] = [
		{ command: "bold", name: "bold", label: "Bold", icon: TextB },
		{ command: "italic", name: "italic", label: "Italic", icon: TextItalic },
		{ command: "bulletList", name: "bulletList", label: "Bullet list", icon: ListBullets },
		{ command: "taskList", name: "taskList", label: "Checklist", icon: ListChecks },
	];

	/** 14px, and 16px under a finger, where iOS zooms into anything smaller. */
	const SIZE = "[--content-size:0.875rem] any-pointer-coarse:[--content-size:1rem]";

	let docs = $state<Record<Field, InlineDoc>>({
		note: scopeNote,
		name: projectName,
		empty: { type: "doc", content: [{ type: "paragraph" }] },
	});
	let editing = $state<Field | null>(null);
	let api = $state.raw<InlineEditorApi>();
	let moved = $state(0);
	const openers: Record<Field, HTMLElement | null> = $state({
		note: null,
		name: null,
		empty: null,
	});

	const isOn = (name: string) => moved >= 0 && (api?.isActive(name) ?? false);
	const isBlank = (doc: InlineDoc) => !JSON.stringify(doc).includes('"text":');

	/** Esc and Done put focus back on what opened the field. */
	async function close(field: Field) {
		editing = null;
		await tick();
		openers[field]?.focus();
	}

	/** Leaving the field by a click or Tab closes it, and focus stays where it went. */
	function left(event: FocusEvent & { currentTarget: HTMLElement }) {
		if (!event.currentTarget.contains(event.relatedTarget as Node | null)) editing = null;
	}
</script>

{#snippet field(name: Field, label: string, style: string, inline = false)}
	<InlineEditor
		doc={docs[name]}
		{inline}
		{label}
		placeholder="Write a note"
		class={`focus-bare tiptap-content ${SIZE} ${style}`}
		onDocChange={(next) => (docs[name] = next)}
		onExit={() => close(name)}
		onReady={(ready) => (api = ready)}
		onState={() => (moved += 1)}
	/>
{/snippet}

{#snippet clickable(name: Field, label: string, hint: string, inline = false)}
	{#if editing === name}
		<div
			class="focus-box mx-[calc(-0.75rem-1px)] rounded-lg border border-border bg-card"
			onfocusout={left}
		>
			{@render field(name, label, "min-h-8.5 px-3 py-1.5 [--content-gap:0]", inline)}
		</div>
	{:else}
		<!-- The button lies over the words: a paragraph can't sit inside one. -->
		<div
			class="relative mx-[calc(-0.75rem-1px)] flex min-h-9 items-center rounded-lg border border-transparent px-3 py-1.5 transition-colors duration-(--duration-quick) hover:bg-muted"
		>
			{#if isBlank(docs[name])}
				<span aria-hidden="true" class="text-sm text-muted-foreground any-pointer-coarse:text-base">
					{hint}
				</span>
			{:else}
				<div class={["min-w-0 [--content-gap:0]", SIZE]}>
					<RichRenderer content={docs[name]} />
				</div>
			{/if}
			<button
				bind:this={openers[name]}
				type="button"
				aria-label={isBlank(docs[name]) ? hint : `Edit ${label.toLowerCase()}`}
				class="absolute inset-0 cursor-text rounded-lg outline-none focus-visible:shadow-(--ring-focus)"
				onclick={() => (editing = name)}
			></button>
		</div>
	{/if}
{/snippet}

<div class="flex w-full max-w-md min-w-0 flex-col gap-12">
	<section class="flex flex-col gap-4">
		<SectionHeader
			title="With a toolbar"
			description="Press Edit. The buttons follow the words under the caret."
		/>
		<div class="focus-box rounded-xl border border-border bg-card">
			<div class="flex items-center gap-0.5 border-b border-border p-1.5">
				{#each TOOLS as tool (tool.command)}
					<Toggle
						size="sm"
						aria-label={tool.label}
						disabled={editing !== "note"}
						bind:pressed={
							() => editing === "note" && isOn(tool.name), () => api?.toggle(tool.command)
						}
					>
						<tool.icon aria-hidden="true" class="size-4" />
					</Toggle>
				{/each}
				<Button
					bind:ref={openers.note}
					variant="ghost"
					size="sm"
					class="ml-auto"
					onclick={() => (editing === "note" ? close("note") : (editing = "note"))}
				>
					{editing === "note" ? "Done" : "Edit"}
				</Button>
			</div>
			{#if editing === "note"}
				{@render field("note", "Call note", "p-4")}
			{:else}
				<div class={["p-4", SIZE]}><RichRenderer content={docs.note} /></div>
			{/if}
		</div>
	</section>

	<section class="flex flex-col gap-4">
		<SectionHeader
			title="Words only"
			description="Click the name to change it. Bold and links work here, lists don't."
		/>
		{@render clickable("name", "Project name", "Name the project", true)}
	</section>

	<section class="flex flex-col gap-4">
		<SectionHeader
			title="Empty"
			description="The hint goes at the first letter. Press Esc to leave the field."
		/>
		{@render clickable("empty", "New note", "Write a note")}
	</section>
</div>
