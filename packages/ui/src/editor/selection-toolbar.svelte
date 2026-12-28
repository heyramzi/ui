<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import type { Editor } from "@tiptap/core";
	import { AllSelection, TextSelection } from "@tiptap/pm/state";
	import { Toolbar } from "bits-ui";
	import {
		CaretDown,
		Code,
		LinkSimple,
		LinkSimpleBreak,
		TextB,
		TextItalic,
		TextStrikethrough,
		TextUnderline,
	} from "phosphor-svelte";
	import { tick as settled } from "svelte";
	import type { EditorLabels } from "#src/editor/editor-labels.js";
	import { keyLabel } from "#src/editor/editor-keys.js";
	import { typedLink } from "#src/editor/safe-url.js";
	import { topLayer } from "#src/editor/top-layer.js";
	import {
		KIND_ICONS,
		kindAt,
		turnInto,
		turnIntoKinds,
		type BlockKind,
	} from "#src/editor/turn-into.js";
	import { Button } from "#src/ui/button/index.js";
	import * as DropdownMenu from "#src/ui/dropdown-menu/index.js";
	import { Input } from "#src/ui/input/index.js";
	import { Kbd } from "#src/ui/kbd/index.js";
	import * as Popover from "#src/ui/popover/index.js";
	import { Separator } from "#src/ui/separator/index.js";
	import * as Tooltip from "#src/ui/tooltip/index.js";

	// =========================
	// TYPES
	// =========================
	interface Props {
		/** The toolbar's id, which the text points at while it's open. */
		id: string;
		editor: Editor;
		/** Bumped by the parent on every transaction, so active states re-read. */
		tick: number;
		labels: EditorLabels;
		/** The editor's own frame. Menus mount in it, so a click in one is still a click in the editor. */
		frame: HTMLElement;
		/** True while the toolbar is on screen. */
		open?: boolean;
	}

	type Mark = { name: string; label: string; keys: string; icon: typeof TextB; run: () => void };

	// =========================
	// PROPS
	// =========================
	let { id, editor, tick, labels, frame, open = $bindable(false) }: Props = $props();

	// =========================
	// CONSTANTS
	// =========================
	const TOOL = "text-muted-foreground aria-pressed:bg-brand/10 aria-pressed:text-brand";
	/** The bar's own height and gap, kept clear above a selection that starts over the fold. */
	const BAR = 48;

	// =========================
	// STATE
	// =========================
	let content = $state<HTMLElement | null>(null);
	let linkInput = $state<HTMLInputElement | null>(null);
	let pressing = $state(false);
	let focused = $state(false);
	let inText = $state(false);
	let dismissed = $state("");
	let linking = $state(false);
	let linkUrl = $state("");
	let linkError = $state(false);
	let turnOpen = $state(false);
	let anchor = $state.raw<{ getBoundingClientRect: () => DOMRect } | null>(null);

	// =========================
	// DERIVED
	// =========================
	let range = $derived.by(() => {
		if (tick < 0) return null;
		const { selection, doc } = editor.state;
		const isText = selection instanceof TextSelection || selection instanceof AllSelection;
		if (!isText || selection.empty) return null;
		// Code takes no marks. Its block menu still turns it into something else.
		if (selection.$from.parent.type.spec.code) return null;
		if (!doc.textBetween(selection.from, selection.to, " ").trim()) return null;
		return { from: selection.from, to: selection.to };
	});
	let key = $derived(range ? `${range.from}-${range.to}` : "");
	let shown = $derived(range !== null && focused && !pressing && dismissed !== key);
	let kind = $derived<BlockKind>((tick >= 0 && kindAt(editor.state.selection.$from)) || "text");
	let linked = $derived(isActive("link"));
	let marks = $derived<Mark[]>([
		mark("bold", labels.bold, "mod+B", TextB, () => editor.commands.toggleBold()),
		mark("italic", labels.italic, "mod+I", TextItalic, () => editor.commands.toggleItalic()),
		mark("underline", labels.underline, "mod+U", TextUnderline, () =>
			editor.commands.toggleUnderline(),
		),
		mark("strike", labels.strike, "mod+shift+S", TextStrikethrough, () =>
			editor.commands.toggleStrike(),
		),
		mark("code", labels.code, "mod+E", Code, () => editor.commands.toggleCode()),
	]);

	// =========================
	// EFFECTS
	// =========================
	$effect(() => {
		open = shown;
		if (!shown) linking = false;
	});

	// A new object on every change, so the bar follows a selection that grows from the keyboard.
	// It keeps the last one while it fades out.
	$effect(() => {
		if (!shown || !range) return;
		const { from, to } = range;
		anchor = Object.assign(
			{ getBoundingClientRect: () => selectionRect(from, to) },
			// floating-ui follows the scroll containers of this element.
			{ contextElement: editor.view.dom },
		);
	});

	// The browser stops drawing the selection once the link field has the focus, so we draw it.
	$effect(() => {
		if (!shown || !linking || !range || typeof Highlight === "undefined") return;
		const start = editor.view.domAtPos(range.from);
		const end = editor.view.domAtPos(range.to);
		const text = document.createRange();
		text.setStart(start.node, start.offset);
		text.setEnd(end.node, end.offset);
		CSS.highlights.set("editor-selection", new Highlight(text));
		return () => CSS.highlights.delete("editor-selection");
	});

	// The bar waits for the pointer to lift, so it never sits under a selection being dragged.
	$effect(() => {
		const dom = editor.view.dom;
		const down = () => (pressing = true);
		const up = () => (pressing = false);
		const focusIn = (e: FocusEvent) => {
			focused = true;
			inText = dom.contains(e.target as Node);
		};
		const focusOut = (e: FocusEvent) => {
			if (!frame.contains(e.relatedTarget as Node | null)) focused = false;
		};
		focused = frame.contains(document.activeElement);
		inText = dom.contains(document.activeElement);
		dom.addEventListener("pointerdown", down);
		dom.addEventListener("dragstart", down);
		for (const name of ["pointerup", "pointercancel", "dragend", "drop"]) {
			window.addEventListener(name, up, true);
		}
		frame.addEventListener("focusin", focusIn);
		frame.addEventListener("focusout", focusOut);
		return () => {
			dom.removeEventListener("pointerdown", down);
			dom.removeEventListener("dragstart", down);
			for (const name of ["pointerup", "pointercancel", "dragend", "drop"]) {
				window.removeEventListener(name, up, true);
			}
			frame.removeEventListener("focusin", focusIn);
			frame.removeEventListener("focusout", focusOut);
		};
	});

	// =========================
	// FUNCTIONS
	// =========================
	function mark(
		name: string,
		label: string,
		keys: string,
		icon: typeof TextB,
		run: () => void,
	): Mark {
		return { name, label, keys, icon, run };
	}

	function isActive(name: string): boolean {
		return tick >= 0 && editor.isActive(name);
	}

	/** The selection's box. One taller than the window keeps its edge in view, so the bar does too. */
	function selectionRect(from: number, to: number): DOMRect {
		const max = editor.state.doc.content.size;
		const start = editor.view.coordsAtPos(Math.min(from, max), 1);
		const end = editor.view.coordsAtPos(Math.min(to, max), -1);
		const oneLine = Math.abs(start.top - end.top) < 4;
		const box = editor.view.dom.getBoundingClientRect();
		const left = oneLine
			? start.left
			: box.left + parseFloat(getComputedStyle(editor.view.dom).paddingLeft);
		const right = oneLine ? end.right : box.right;
		const inView = end.bottom > BAR && start.top < window.innerHeight;
		const top = inView ? Math.max(start.top, BAR) : start.top;
		return new DOMRect(left, top, right - left, Math.max(end.bottom - top, 0));
	}

	/** Puts the caret back in the text when the focus is in the bar. */
	function toText() {
		if (!inText) editor.view.focus();
	}

	/** Closes the bar until the selection changes. */
	export function dismiss() {
		dismissed = key;
		toText();
	}

	/** Alt+F10: the focus moves to the first tool. */
	export function focusFirst() {
		content?.querySelector<HTMLElement>("button")?.focus();
	}

	/** Shows the link field, filled with the link under the selection. */
	export async function openLink() {
		linkUrl = editor.getAttributes("link").href ?? "";
		linkError = false;
		linking = true;
		await settled();
		linkInput?.focus();
		linkInput?.select();
	}

	function closeLink() {
		linking = false;
		toText();
	}

	function applyLink() {
		const href = typedLink(linkUrl);
		linkError = !href;
		if (!href) return;
		const chain = editor.chain();
		if (linked) chain.extendMarkRange("link");
		chain.setLink({ href }).run();
		closeLink();
	}

	function removeLink() {
		editor.chain().extendMarkRange("link").unsetLink().run();
		closeLink();
	}

	/** Escape steps back once: out of the link field first, then out of the bar. */
	function onkeydown(e: KeyboardEvent) {
		if (e.key !== "Escape") return;
		e.preventDefault();
		e.stopPropagation();
		if (linking) closeLink();
		else dismiss();
	}

	/** A press on a tool leaves the focus, and so the selection, in the text. */
	function onmousedown(e: MouseEvent) {
		if (!(e.target as Element).closest("input")) e.preventDefault();
	}
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
{#snippet tool(
	label: string,
	Icon: typeof TextB,
	run: () => void,
	pressed?: boolean,
	keys?: string,
)}
	<Tooltip.Root>
		<Tooltip.Trigger aria-label={label} aria-pressed={pressed} onclick={run}>
			{#snippet child({ props: trigger })}
				<Toolbar.Button {...trigger}>
					{#snippet child({ props })}
						<Button {...props} variant="ghost" size="sm" icon class={TOOL}>
							<Icon aria-hidden="true" class="size-4" weight={pressed ? "bold" : "regular"} />
						</Button>
					{/snippet}
				</Toolbar.Button>
			{/snippet}
		</Tooltip.Trigger>
		<Tooltip.Content>
			{label}
			{#if keys}<Kbd>{keyLabel(keys)}</Kbd>{/if}
		</Tooltip.Content>
	</Tooltip.Root>
{/snippet}

<Popover.Root
	bind:open={
		() => shown,
		(next) => {
			if (!next) dismissed = key;
		}
	}
>
	<Popover.Content
		{@attach topLayer}
		{id}
		bind:ref={content}
		customAnchor={anchor}
		side="top"
		align="start"
		sideOffset={6}
		trapFocus={false}
		portalProps={{ disabled: true }}
		onOpenAutoFocus={(e) => e.preventDefault()}
		onCloseAutoFocus={(e) => e.preventDefault()}
		aria-label={labels.formatting}
		class="flex w-max items-center gap-px overflow-x-auto rounded-xl p-1"
	>
		{#snippet child({ props, wrapperProps })}
			<div {...wrapperProps}>
				<Toolbar.Root {...props} {onkeydown} {onmousedown}>
					{#snippet child({ props: root })}
						<Tooltip.Provider>
							<div {...root} aria-label={labels.formatting}>
								{#if linking}
									<form
										class="flex items-center gap-1"
										novalidate
										onsubmit={(e) => {
											e.preventDefault();
											applyLink();
										}}
									>
										<Input
											bind:ref={linkInput}
											bind:value={linkUrl}
											type="url"
											size="sm"
											class="w-56"
											placeholder={labels.linkPlaceholder}
											aria-label={labels.link}
											aria-invalid={linkError || undefined}
											aria-describedby={linkError ? `${id}-error` : undefined}
											oninput={() => (linkError = false)}
										/>
										{#if linkError}
											<span id="{id}-error" role="alert" class="px-1 text-xs text-destructive-ink">
												{labels.linkInvalid}
											</span>
										{/if}
										<Button type="submit" size="sm">{labels.applyLink}</Button>
										{#if linked}
											<Button
												variant="ghost"
												size="sm"
												icon
												class="text-muted-foreground"
												aria-label={labels.removeLink}
												title={labels.removeLink}
												onclick={removeLink}
											>
												<LinkSimpleBreak aria-hidden="true" class="size-4" />
											</Button>
										{/if}
									</form>
								{:else}
									<DropdownMenu.Root bind:open={turnOpen}>
										<DropdownMenu.Trigger>
											{#snippet child({ props: trigger })}
												<Toolbar.Button {...trigger}>
													{#snippet child({ props })}
														<Button {...props} variant="ghost" size="sm" class="gap-1 font-normal">
															<span class="sr-only">{labels.turnInto}:</span>
															{labels[kind]}
															<CaretDown
																aria-hidden="true"
																weight="bold"
																class="size-3 text-muted-foreground"
															/>
														</Button>
													{/snippet}
												</Toolbar.Button>
											{/snippet}
										</DropdownMenu.Trigger>
										<DropdownMenu.Content
											{@attach topLayer}
											portalProps={{ to: frame }}
											sideOffset={8}
											class="min-w-44"
											onCloseAutoFocus={(e) => {
												e.preventDefault();
												editor.view.focus();
											}}
										>
											<DropdownMenu.Label>{labels.turnInto}</DropdownMenu.Label>
											<DropdownMenu.RadioGroup value={kind}>
												{#each turnIntoKinds(editor) as option (option)}
													{const Icon = $derived(KIND_ICONS[option])}
													<DropdownMenu.RadioItem
														value={option}
														onSelect={() => turnInto(editor, option)}
													>
														<Icon aria-hidden="true" class="text-muted-foreground" />
														{labels[option]}
													</DropdownMenu.RadioItem>
												{/each}
											</DropdownMenu.RadioGroup>
										</DropdownMenu.Content>
									</DropdownMenu.Root>
									<Separator orientation="vertical" class="mx-1 h-4 self-center" />
									{#each marks as m (m.name)}
										{@render tool(m.label, m.icon, m.run, isActive(m.name), m.keys)}
									{/each}
									<Separator orientation="vertical" class="mx-1 h-4 self-center" />
									{@render tool(labels.link, LinkSimple, openLink, linked, "mod+K")}
								{/if}
							</div>
						</Tooltip.Provider>
					{/snippet}
				</Toolbar.Root>
			</div>
		{/snippet}
	</Popover.Content>
</Popover.Root>

<style>
	@layer theme, base, components, utilities;

	@layer components {
		:global(::highlight(editor-selection)) {
			background-color: color-mix(in oklab, var(--color-brand) 18%, transparent);
		}
	}
</style>
