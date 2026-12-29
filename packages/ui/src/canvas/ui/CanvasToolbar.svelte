<script lang="ts" module>
	import type { PenColor } from "#src/canvas/pen/types.js";
	import type { CanvasTool } from "#src/canvas/ui/tools.js";

	export interface ToolbarLabels {
		toolbar: string;
		style: string;
		tools: Record<CanvasTool, string> & { shapes: string; note: string };
		colors: Record<PenColor, string>;
		/** Small, medium, large. */
		sizes: readonly [string, string, string];
		/** What a screen reader hears when the selection changes. English when left out. */
		selected?: (names: readonly string[]) => string;
		/** What it hears after a delete. English when left out. */
		removed?: (count: number) => string;
	}
</script>

<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import { Panel, useSvelteFlowStore } from "@xyflow/svelte";
	import { Toolbar } from "bits-ui";
	import type { Snippet } from "svelte";
	import "#src/canvas/pen/pen.css";
	import { PEN_COLORS } from "#src/canvas/pen/types.js";
	import "#src/canvas/ui/canvas-ui.css";
	import ToolIcon from "#src/canvas/components/icons/ToolIcon.svelte";
	import BarTooltip from "#src/canvas/ui/BarTooltip.svelte";
	import CanvasButton from "#src/canvas/ui/CanvasButton.svelte";
	import * as Tooltip from "#src/ui/tooltip/index.js";
	import {
		hasBrush,
		hasColor,
		isBrushTool,
		isShapeTool,
		keyForTool,
		type BrushLevel,
		type BrushTool,
	} from "#src/canvas/ui/tools.js";

	// =========================
	// TYPES
	// =========================
	interface Props {
		tool: CanvasTool;
		color: PenColor;
		level: BrushLevel;
		labels: ToolbarLabels;
		/** The note button drops a note card, so the host owns what it does. Omit it to hide the button. */
		onNote?: () => void;
		/** Sits last on the rail, for what only the host knows, like the card palette. */
		extra?: Snippet;
	}

	// =========================
	// PROPS
	// =========================
	let {
		tool = $bindable(),
		color = $bindable(),
		level = $bindable(),
		labels,
		onNote,
		extra,
	}: Props = $props();

	// =========================
	// STATE
	// =========================
	let lastShape = $state<"rectangle" | "ellipse" | "diamond">("rectangle");
	let lastBrush = $state<BrushTool>("pen");
	let styleBar = $state<HTMLElement | null>(null);
	/** The value of the style bar item that had focus when its layout changed, or null when focus was elsewhere. */
	let refocus: string | null = null;
	const store = useSvelteFlowStore();
	/** How many nodes the last delete took, until the selection changes again. */
	let removed = $state(0);

	// =========================
	// DERIVED
	// =========================
	const selectedLabel = (names: readonly string[]) =>
		names.length === 1 ? `${names[0] || "1"} selected` : `${names.length} selected`;
	const removedLabel = (count: number) => `${count} removed`;

	/* Svelte Flow announces a move and nothing else, so the selection is said here. */
	let picked = $derived(store.nodes.filter((node) => node.selected));
	let said = $derived.by(() => {
		if (picked.length > 0)
			return (labels.selected ?? selectedLabel)(picked.map((node) => node.ariaLabel ?? ""));
		return removed > 0 ? (labels.removed ?? removedLabel)(removed) : "";
	});

	const BRUSHES = ["pen", "highlighter", "eraser"] as const;
	const SHAPES = ["rectangle", "ellipse", "diamond"] as const;
	const BRUSH_DOT = [4, 7, 11] as const;
	const SINGLE_TOOLS = ["select", "hand", "connect"] as const;

	let shapeActive = $derived(isShapeTool(tool));
	let brushActive = $derived(isBrushTool(tool));
	let showStyle = $derived(brushActive || shapeActive || hasColor(tool));
	/** The brush and shape buttons stand for a family of tools, so the rail's pick is the family. */
	let railValue = $derived(brushActive ? "brush" : shapeActive ? "shapes" : tool);
	// Roving focus remembers its tab stop by element, so a bar whose items change is rebuilt fresh.
	let styleLayout = $derived(
		`${brushActive ? "brush" : shapeActive ? "shape" : "none"}-${hasColor(tool)}-${hasBrush(tool)}`,
	);

	// =========================
	// EFFECTS
	// =========================
	// Nodes picked or brought back end the news of a delete, so the next one is said again.
	let count = 0;
	$effect(() => {
		if (picked.length > 0 || store.nodes.length > count) removed = 0;
		count = store.nodes.length;
	});

	$effect(() => {
		if (isShapeTool(tool)) lastShape = tool;
		if (isBrushTool(tool)) lastBrush = tool;
	});

	$effect.pre(() => {
		void styleLayout;
		const active = document.activeElement;
		refocus =
			active instanceof HTMLElement && styleBar?.contains(active)
				? (active.dataset.value ?? "")
				: null;
	});

	$effect(() => {
		void styleLayout;
		if (refocus === null || !styleBar) return;
		const items = [...styleBar.querySelectorAll<HTMLElement>("[data-toolbar-item]")];
		(items.find((item) => item.dataset.value === refocus) ?? items[0])?.focus();
		refocus = null;
	});

	// =========================
	// FUNCTIONS
	// =========================
	// A single-select group sends "" when its pressed item is pressed again. A tool stays picked.
	function pickRail(value: string) {
		if (value === "brush") tool = lastBrush;
		else if (value === "shapes") tool = lastShape;
		else if (value) tool = value as CanvasTool;
	}

	// Svelte Flow blurs a node a frame after Esc deselects it, which stops the tool letters.
	// A later frame refocuses it. On the window, so it runs after the node's delegated handler.
	function keepNodeFocus(panel: HTMLElement) {
		const flow = panel.closest<HTMLElement>(".svelte-flow");
		if (!flow) return;
		const onkeydown = (event: KeyboardEvent) => {
			const node = event.target;
			if (event.key !== "Escape" || !(node instanceof HTMLElement)) return;
			if (!node.matches(".svelte-flow__node") || !flow.contains(node)) return;
			requestAnimationFrame(() => node.isConnected && node.focus());
		};
		const ondelete = (event: KeyboardEvent) => afterDelete(event, flow);
		window.addEventListener("keydown", onkeydown);
		// Captured, so the nodes are counted before the host deletes them.
		flow.addEventListener("keydown", ondelete, true);
		return () => {
			window.removeEventListener("keydown", onkeydown);
			flow.removeEventListener("keydown", ondelete, true);
		};
	}

	// A deleted node takes focus with it, and undo then has nothing to hear it. The board takes
	// it, never the next node: Svelte Flow pans to a node that gets focus.
	function afterDelete(event: KeyboardEvent, flow: HTMLElement) {
		const node = event.target;
		if (event.key !== "Delete" && event.key !== "Backspace") return;
		if (!(node instanceof HTMLElement) || !node.matches(".svelte-flow__node")) return;
		const before = store.nodes.length;
		const settle = () => {
			if (node.isConnected) return;
			removed = before - store.nodes.length;
			if (document.activeElement !== document.body) return;
			flow.tabIndex = -1;
			flow.focus({ preventScroll: true });
		};
		// Svelte Flow asks `onbeforedelete` first, so the node leaves a frame late.
		requestAnimationFrame(() => requestAnimationFrame(settle));
	}

	function pickTool(value: string) {
		if (value) tool = value as CanvasTool;
	}

	function pickColor(value: string) {
		if (value) color = value as PenColor;
	}

	function pickLevel(value: string) {
		if (value) level = Number(value) as BrushLevel;
	}
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
<Panel position="center-left" class="cv-dock" {@attach keepNodeFocus}>
	<p class="sr-only" role="status">{said}</p>
	<Tooltip.Provider>
		<div class="cv-row">
			<Toolbar.Root
				class="cv-bar cv-rail"
				orientation="vertical"
				aria-orientation="vertical"
				aria-label={labels.toolbar}
			>
				<Toolbar.Group type="single" class="cv-group" bind:value={() => railValue, pickRail}>
					{#each SINGLE_TOOLS as id (id)}
						{@render railItem(id, labels.tools[id], keyForTool(id), id)}
					{/each}
					{@render railItem(
						"brush",
						labels.tools[lastBrush],
						keyForTool(lastBrush),
						brushActive ? (tool as BrushTool) : lastBrush,
					)}
					{@render railItem("text", labels.tools.text, keyForTool("text"), "text")}
					{@render railItem(
						"shapes",
						labels.tools.shapes,
						keyForTool("rectangle"),
						shapeActive ? (tool as typeof lastShape) : lastShape,
					)}
					{@render railItem("frame", labels.tools.frame, keyForTool("frame"), "frame")}
				</Toolbar.Group>
				{#if onNote}
					<Toolbar.Button onclick={onNote}>
						{#snippet child({ props })}
							<CanvasButton {...props} label={labels.tools.note} shortcut="N" side="right">
								<ToolIcon name="note" />
							</CanvasButton>
						{/snippet}
					</Toolbar.Button>
				{/if}

				{#if extra}
					<span class="cv-gap" aria-hidden="true"></span>
					{@render extra()}
				{/if}
			</Toolbar.Root>

			{#if showStyle}
				<div class="cv-bar t-enter" bind:this={styleBar}>
					{#key styleLayout}
						<Toolbar.Root class="cv-group" aria-label={labels.style}>
							{#if brushActive || shapeActive}
								<Toolbar.Group type="single" class="cv-group" bind:value={() => tool, pickTool}>
									{#each brushActive ? BRUSHES : SHAPES as kind (kind)}
										<Toolbar.GroupItem value={kind}>
											{#snippet child({ props })}
												<CanvasButton
													{...props}
													label={labels.tools[kind]}
													shortcut={keyForTool(kind)}
												>
													<ToolIcon name={kind} />
												</CanvasButton>
											{/snippet}
										</Toolbar.GroupItem>
									{/each}
								</Toolbar.Group>
							{/if}

							{#if hasColor(tool)}
								{#if brushActive || shapeActive}<span class="cv-gap" aria-hidden="true"></span>{/if}
								<Toolbar.Group type="single" class="cv-group" bind:value={() => color, pickColor}>
									{#each PEN_COLORS as swatch (swatch)}
										<BarTooltip label={labels.colors[swatch]}>
											{#snippet child({ props })}
												<Toolbar.GroupItem
													{...props}
													value={swatch}
													class="cv-swatch"
													style="--swatch: var(--pen-{swatch})"
												/>
											{/snippet}
										</BarTooltip>
									{/each}
								</Toolbar.Group>
							{/if}

							{#if hasBrush(tool)}
								<span class="cv-gap" aria-hidden="true"></span>
								<Toolbar.Group
									type="single"
									class="cv-group"
									bind:value={() => String(level), pickLevel}
								>
									{#each BRUSH_DOT as dot, index (index)}
										<Toolbar.GroupItem value={String(index)}>
											{#snippet child({ props })}
												<CanvasButton {...props} label={labels.sizes[index]}>
													<span class="cv-dot" style:--dot="{dot}px"></span>
												</CanvasButton>
											{/snippet}
										</Toolbar.GroupItem>
									{/each}
								</Toolbar.Group>
							{/if}
						</Toolbar.Root>
					{/key}
				</div>
			{/if}
		</div>
	</Tooltip.Provider>
</Panel>

{#snippet railItem(value: string, label: string, shortcut: string, icon: CanvasTool)}
	<Toolbar.GroupItem {value}>
		{#snippet child({ props })}
			<CanvasButton {...props} {label} {shortcut} side="right">
				<ToolIcon name={icon} />
			</CanvasButton>
		{/snippet}
	</Toolbar.GroupItem>
{/snippet}
