<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import type { Editor } from "@tiptap/core";
	import { NodeSelection, Selection, type Transaction } from "@tiptap/pm/state";
	import {
		ArrowDown,
		ArrowUp,
		ArrowsClockwise,
		Check,
		Copy,
		DotsSixVertical,
		LinkSimple,
		Plus,
		Trash,
		Warning,
	} from "phosphor-svelte";
	import {
		addBelow,
		blockAt,
		blockIndex,
		blockKind,
		deleteBlock,
		duplicateBlock,
		selectBlock,
	} from "#src/editor/block-actions.js";
	import { moveBlock } from "#src/editor/block-move.js";
	import { copyAnchor } from "#src/editor/doc-blocks.js";
	import { keyLabel } from "#src/editor/editor-keys.js";
	import type { EditorLabels } from "#src/editor/editor-labels.js";
	import { topLayer } from "#src/editor/top-layer.js";
	import { KIND_ICONS, turnInto, turnIntoKinds, type BlockKind } from "#src/editor/turn-into.js";
	import { Button } from "#src/ui/button/index.js";
	import * as DropdownMenu from "#src/ui/dropdown-menu/index.js";
	import { Kbd } from "#src/ui/kbd/index.js";
	import * as Tooltip from "#src/ui/tooltip/index.js";

	// =========================
	// TYPES
	// =========================
	interface Props {
		editor: Editor;
		/** Bumped by the parent on every transaction, so the block under the handle re-reads. */
		tick: number;
		labels: EditorLabels;
		/** The editor's own frame, which the gutter and its menu are placed in. */
		frame: HTMLElement;
		/** Headings have an address, so the menu can copy it. The words and the callback for it. */
		anchors: { label: string; onCopy?: (url: string, id: string) => void } | null;
		/** The slash menu opens on the new line. */
		onAdd: () => void;
	}

	type Place = {
		/** The middle of the block's first line, and where the buttons end. */
		top: number;
		left: number;
		/** No room for both buttons, so the menu alone shows. It adds a block too. */
		narrow: boolean;
		block: { top: number; left: number; width: number; height: number };
	};

	// =========================
	// PROPS
	// =========================
	let { editor, tick, labels, frame, anchors, onAdd }: Props = $props();

	// =========================
	// CONSTANTS
	// =========================
	/** The two buttons and their gap to the text, and the handle alone. */
	const WIDTH = 48;
	const HANDLE = 20;
	const FIRST_LINE = "p, h1, h2, h3, h4, pre, td, th";
	const BUTTON =
		"h-6 rounded-md text-muted-foreground/70 hover:text-foreground aria-expanded:text-foreground any-pointer-coarse:h-6";

	// =========================
	// STATE
	// =========================
	const uid = $props.id();
	let index = $state(-1);
	let touch = $state(false);
	let focused = $state(false);
	let menuOpen = $state(false);
	let dragging = $state(false);
	let copied = $state<boolean | null>(null);
	let resized = $state(0);
	let handle = $state<HTMLElement | null>(null);
	let place = $state.raw<Place | null>(null);

	// =========================
	// DERIVED
	// =========================
	// A finger has no hover, so on touch the caret's block carries the handle.
	let current = $derived(
		touch && !menuOpen && tick >= 0 ? (focused ? blockIndex(editor.state) : -1) : index,
	);
	let block = $derived(tick >= 0 ? blockAt(editor.state.doc, current) : null);
	let kind = $derived(block && blockKind(block.node));
	let last = $derived(block ? block.index === editor.state.doc.childCount - 1 : true);
	let shown = $derived(block !== null && place !== null && !dragging);

	// =========================
	// EFFECTS
	// =========================
	// After the transaction has drawn. The last place stays while the buttons fade out.
	$effect(() => {
		if (!block || resized < 0) return;
		place = measure(block.pos) ?? place;
	});

	$effect(() => {
		const dom = editor.view.dom;
		const watch = new ResizeObserver(() => resized++);
		watch.observe(frame);
		const press = (e: PointerEvent) => (touch = e.pointerType !== "mouse");
		// Typing is not the moment for buttons beside the line.
		const type = (e: KeyboardEvent) => {
			if (menuOpen || e.metaKey || e.ctrlKey || e.altKey) return;
			cancelAnimationFrame(frameRequest);
			frameRequest = 0;
			index = -1;
		};
		// The frame, so a tap on the handle keeps the handle.
		const focus = () => (focused = true);
		const blur = (e: FocusEvent) => (focused = frame.contains(e.relatedTarget as Node | null));
		focused = frame.contains(document.activeElement);
		dom.addEventListener("pointerdown", press);
		dom.addEventListener("keydown", type);
		frame.addEventListener("focusin", focus);
		frame.addEventListener("focusout", blur);
		return () => {
			watch.disconnect();
			dom.removeEventListener("pointerdown", press);
			dom.removeEventListener("keydown", type);
			frame.removeEventListener("focusin", focus);
			frame.removeEventListener("focusout", blur);
		};
	});

	// =========================
	// FUNCTIONS
	// =========================
	function element(pos: number): HTMLElement | null {
		const dom = editor.view.nodeDOM(pos);
		return dom instanceof HTMLElement ? dom : null;
	}

	/** Where the text starts, inside the padding a framed editor has. */
	function textLeft(): number {
		const dom = editor.view.dom;
		return dom.getBoundingClientRect().left + parseFloat(getComputedStyle(dom).paddingLeft);
	}

	/** The left edge of whatever would cut the buttons off. */
	function clipLeft(): number {
		let edge = 0;
		for (let el = frame.parentElement; el && el !== document.body; el = el.parentElement) {
			if (getComputedStyle(el).overflowX !== "visible") {
				edge = Math.max(edge, el.getBoundingClientRect().left);
			}
		}
		return edge;
	}

	function measure(pos: number): Place | null {
		const dom = element(pos);
		if (!dom) return null;
		const box = dom.getBoundingClientRect();
		const origin = frame.getBoundingClientRect();
		const line = dom.matches(FIRST_LINE) ? dom : dom.querySelector<HTMLElement>(FIRST_LINE);
		let middle = box.top + Math.min(box.height, 28) / 2;
		if (line) {
			const style = getComputedStyle(line);
			const height = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.5;
			middle = line.getBoundingClientRect().top + parseFloat(style.paddingTop) + height / 2;
		}
		const left = textLeft();
		const edge = clipLeft();
		const narrow = touch || left - edge < WIDTH;
		return {
			top: middle - origin.top,
			// 4px from the text, or as far as a thin margin lets the handle go.
			left: (narrow ? Math.max(left - 4, edge + HANDLE) : left - 4) - origin.left,
			narrow,
			block: {
				top: box.top - origin.top,
				left: left - origin.left,
				width: box.right - left,
				height: box.height,
			},
		};
	}

	/** The top-level block nearest a height in the window. */
	function blockNear(y: number): number {
		const { view, state } = editor;
		const hit = view.posAtCoords({ left: textLeft() + 4, top: y });
		if (!hit) return -1;
		const guess = Math.min(state.doc.resolve(hit.pos).index(0), state.doc.childCount - 1);
		let best = -1;
		let distance = Infinity;
		for (let i = guess - 1; i <= guess + 1; i++) {
			const near = blockAt(state.doc, i);
			const box = near && element(near.pos)?.getBoundingClientRect();
			if (!box) continue;
			const away = Math.max(box.top - y, y - box.bottom, 0);
			if (away < distance) [best, distance] = [i, away];
		}
		return best;
	}

	let frameRequest = 0;
	let seen = { x: -1, y: -1 };

	// On the document, because the buttons can sit outside the editor's own box, in the page's margin.
	function onpointermove(e: PointerEvent) {
		if (e.pointerType !== "mouse" || menuOpen || dragging) return;
		// A layout change sends a move with the pointer still. That one must not bring the buttons back.
		if (e.clientX === seen.x && e.clientY === seen.y) return;
		seen = { x: e.clientX, y: e.clientY };
		touch = false;
		if (frameRequest || !editor.isEditable) return;
		const target = e.target as Node;
		frameRequest = requestAnimationFrame(() => {
			frameRequest = 0;
			if (editor.isDestroyed || menuOpen || dragging) return;
			const { x, y } = seen;
			const box = editor.view.dom.getBoundingClientRect();
			const inside = y >= box.top && y <= box.bottom && x >= textLeft() - WIDTH && x <= box.right;
			// Something else lies over the text: a dialog, a menu.
			const covered = !frame.contains(target) && !target.contains(frame);
			index = inside && !covered && e.buttons === 0 ? blockNear(y) : -1;
		});
	}

	/** Mod+/: the menu of the caret's block, for a keyboard. */
	export function openMenu() {
		index = blockIndex(editor.state);
		menuOpen = true;
	}

	/** Runs a change on the block, then follows it. */
	function run(tr: Transaction | null, next = -1) {
		if (tr) editor.view.dispatch(tr);
		index = next;
	}

	function turn(to: BlockKind) {
		const at = current;
		const tr = selectBlock(editor.state, at);
		if (!tr) return;
		editor.view.dispatch(tr);
		turnInto(editor, to);
		collapse();
		index = at;
	}

	/** The caret at the start of what's selected, so the next key never types over a whole block. */
	function collapse() {
		const { state, view } = editor;
		if (state.selection.empty) return;
		view.dispatch(
			state.tr.setSelection(Selection.near(state.doc.resolve(state.selection.from), 1)),
		);
	}

	function move(dir: -1 | 1) {
		const at = blockAt(editor.state.doc, current);
		if (!at) return;
		const { state, view } = editor;
		if (blockIndex(state) !== at.index) {
			view.dispatch(state.tr.setSelection(Selection.near(state.doc.resolve(at.pos), 1)));
		}
		run(moveBlock(editor.state, dir), at.index + dir);
	}

	function add() {
		run(addBelow(editor.state, current));
		editor.view.focus();
		onAdd();
	}

	async function copyLink() {
		const id = block && element(block.pos)?.id;
		copied = id ? await copyAnchor(id, anchors?.onCopy) : false;
		setTimeout(() => (menuOpen = false), 1000);
	}

	// The same handover ProseMirror does for its own drags, so its drop moves the block.
	function ondragstart(e: DragEvent) {
		if (!block || !e.dataTransfer) return;
		const { view } = editor;
		const dom = element(block.pos);
		const node = NodeSelection.create(view.state.doc, block.pos);
		view.dispatch(view.state.tr.setSelection(node));
		const slice = node.content();
		const clip = view.serializeForClipboard(slice);
		e.dataTransfer.clearData();
		e.dataTransfer.setData("text/html", clip.dom.innerHTML);
		e.dataTransfer.setData("text/plain", clip.text);
		e.dataTransfer.effectAllowed = "copyMove";
		if (dom) e.dataTransfer.setDragImage(dom, 0, 0);
		view.dragging = { slice, move: true, node } as typeof view.dragging;
		dragging = true;
	}

	function ondragend() {
		dragging = false;
		editor.view.dragging = null;
		index = -1;
		collapse();
		editor.view.focus();
	}
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
<svelte:document {onpointermove} />

{#snippet hint(label: string, keys?: string)}
	<Tooltip.Content side="bottom">
		{label}
		{#if keys}<Kbd>{keyLabel(keys)}</Kbd>{/if}
	</Tooltip.Content>
{/snippet}

{#if place && (menuOpen || dragging)}
	<div
		class="block-lit"
		style:top="{place.block.top}px"
		style:left="{place.block.left}px"
		style:width="{place.block.width}px"
		style:height="{place.block.height}px"
	></div>
{/if}

<Tooltip.Provider delayDuration={600}>
	<div
		class={["block-gutter", { shown: shown || menuOpen }]}
		inert={!shown && !menuOpen}
		style:top="{place?.top ?? 0}px"
		style:left="{place?.left ?? 0}px"
	>
		{#if !place?.narrow}
			<Tooltip.Root>
				<Tooltip.Trigger aria-label={labels.addBelow} tabindex={-1} onclick={add}>
					{#snippet child({ props })}
						<Button
							{...props}
							variant="ghost"
							size="sm"
							icon
							class={[BUTTON, "w-6 any-pointer-coarse:w-6"]}
							onmousedown={(e) => e.preventDefault()}
						>
							<Plus aria-hidden="true" class="size-4" />
						</Button>
					{/snippet}
				</Tooltip.Trigger>
				{@render hint(labels.addBelow)}
			</Tooltip.Root>
		{/if}
		<Tooltip.Root disabled={menuOpen}>
			<Tooltip.Trigger
				aria-label={labels.blockMenu}
				aria-haspopup="menu"
				aria-expanded={menuOpen}
				aria-controls={menuOpen ? `${uid}-menu` : undefined}
				tabindex={-1}
				onclick={() => {
					index = current;
					menuOpen = !menuOpen;
				}}
			>
				{#snippet child({ props })}
					<Button
						{...props}
						bind:ref={handle}
						variant="ghost"
						size="sm"
						icon
						class={[
							BUTTON,
							"w-5 cursor-grab active:cursor-grabbing any-pointer-coarse:w-5",
							// 44px tall under a finger. The words start right after it, so it grows no wider.
							"relative any-pointer-coarse:after:absolute any-pointer-coarse:after:-inset-y-2.5 any-pointer-coarse:after:-inset-x-1",
						]}
						draggable="true"
						onmousedown={(e) => {
							// A tap takes the focus off the text on a phone. A mouse needs the default to drag.
							if (touch) e.preventDefault();
						}}
						{ondragstart}
						{ondragend}
					>
						<DotsSixVertical aria-hidden="true" class="size-4" weight="bold" />
					</Button>
				{/snippet}
			</Tooltip.Trigger>
			{@render hint(labels.dragHint, "mod+/")}
		</Tooltip.Root>
	</div>
</Tooltip.Provider>

<DropdownMenu.Root
	bind:open={menuOpen}
	onOpenChangeComplete={(open) => {
		if (!open) copied = null;
	}}
>
	<DropdownMenu.Content
		{@attach topLayer}
		id="{uid}-menu"
		customAnchor={handle}
		portalProps={{ to: frame }}
		aria-label={labels.blockMenu}
		class="min-w-52"
		onInteractOutside={(e) => {
			// The handle's own click closes it.
			if (handle?.contains(e.target as Node)) e.preventDefault();
		}}
		onCloseAutoFocus={(e) => {
			e.preventDefault();
			editor.view.focus();
		}}
	>
		{#if kind}
			<DropdownMenu.Sub>
				<DropdownMenu.SubTrigger>
					<ArrowsClockwise aria-hidden="true" />
					{labels.turnInto}
				</DropdownMenu.SubTrigger>
				<DropdownMenu.SubContent {@attach topLayer} portalProps={{ to: frame }} class="min-w-44">
					<DropdownMenu.RadioGroup value={kind}>
						{#each turnIntoKinds(editor) as option (option)}
							{const Icon = $derived(KIND_ICONS[option])}
							<DropdownMenu.RadioItem value={option} onSelect={() => turn(option)}>
								<Icon aria-hidden="true" class="text-muted-foreground" />
								{labels[option]}
							</DropdownMenu.RadioItem>
						{/each}
					</DropdownMenu.RadioGroup>
				</DropdownMenu.SubContent>
			</DropdownMenu.Sub>
		{/if}
		<DropdownMenu.Item onSelect={add}>
			<Plus aria-hidden="true" />
			{labels.addBelow}
		</DropdownMenu.Item>
		<DropdownMenu.Item onSelect={() => run(duplicateBlock(editor.state, current), current + 1)}>
			<Copy aria-hidden="true" />
			{labels.duplicate}
			<DropdownMenu.Shortcut>{keyLabel("mod+D")}</DropdownMenu.Shortcut>
		</DropdownMenu.Item>
		<DropdownMenu.Item disabled={current <= 0} onSelect={() => move(-1)}>
			<ArrowUp aria-hidden="true" />
			{labels.moveUp}
			<DropdownMenu.Shortcut>{keyLabel("alt+shift+↑")}</DropdownMenu.Shortcut>
		</DropdownMenu.Item>
		<DropdownMenu.Item disabled={last} onSelect={() => move(1)}>
			<ArrowDown aria-hidden="true" />
			{labels.moveDown}
			<DropdownMenu.Shortcut>{keyLabel("alt+shift+↓")}</DropdownMenu.Shortcut>
		</DropdownMenu.Item>
		{#if anchors && block?.node.type.name === "heading"}
			<DropdownMenu.Item closeOnSelect={false} onSelect={copyLink}>
				{#if copied === null}
					<LinkSimple aria-hidden="true" />
					{anchors.label}
				{:else if copied}
					<Check aria-hidden="true" />
					{labels.linkCopied}
				{:else}
					<Warning aria-hidden="true" />
					{labels.copyFailed}
				{/if}
			</DropdownMenu.Item>
		{/if}
		<DropdownMenu.Separator />
		<DropdownMenu.Item
			variant="destructive"
			onSelect={() => run(deleteBlock(editor.state, current))}
		>
			<Trash aria-hidden="true" />
			{labels.delete}
		</DropdownMenu.Item>
	</DropdownMenu.Content>
</DropdownMenu.Root>

<span class="sr-only" role="status">
	{copied === null ? "" : copied ? labels.linkCopied : labels.copyFailed}
</span>

<!-- =========================== -->
<!-- STYLE -->
<!-- =========================== -->
<style>
	@layer theme, base, components, utilities;

	@layer components {
		/* `left` is where the buttons end. They jump from block to
		   block and only fade: a handle that slid down the page would trail the pointer. */
		.block-gutter {
			position: absolute;
			z-index: 10;
			display: flex;
			opacity: 0;
			translate: -100% -50%;
			transition: opacity var(--duration-quick) var(--ease-smooth-out);
		}

		.block-gutter.shown {
			opacity: 1;
		}

		.block-lit {
			position: absolute;
			border-radius: var(--radius-sm);
			background: color-mix(in oklab, var(--color-brand) 10%, transparent);
			pointer-events: none;
		}

		@media (forced-colors: active) {
			.block-lit {
				border: 1px solid Highlight;
			}
		}
	}
</style>
