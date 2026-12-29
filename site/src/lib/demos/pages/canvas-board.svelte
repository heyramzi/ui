<script lang="ts">
	import { Background, SvelteFlow, type Edge, type Node } from "@xyflow/svelte";
	import "@xyflow/svelte/dist/style.css";
	import {
		createCanvasDispatcher,
		createRegistry,
		resolveEditorKeyAction,
		setDiagramEditorContext,
	} from "@heyramzi/ui/canvas";
	import { frameOps } from "@heyramzi/ui/canvas/editor/frame.js";
	import type { PenColor } from "@heyramzi/ui/canvas/pen/index.js";
	import { penUiPlugin } from "@heyramzi/ui/canvas/pen/ui.js";
	import {
		brushSize,
		DEFAULT_BRUSH_LEVEL,
		isDrawingTool,
		resolveToolKey,
		type CanvasTool,
	} from "@heyramzi/ui/canvas/ui/tools.js";
	import CanvasToolbar from "@heyramzi/ui/canvas/ui/CanvasToolbar.svelte";
	import FrameLayer from "@heyramzi/ui/canvas/ui/FrameLayer.svelte";
	import PenLayer from "@heyramzi/ui/canvas/ui/PenLayer.svelte";
	import CanvasZoomKeys from "#lib/demos/pages/canvas-zoom-keys.svelte";

	interface Props {
		/** Names the board, since a page can hold several. */
		name: string;
		start?: Node[];
		links?: Edge[];
		tool?: CanvasTool;
	}

	let { name, start = [], links = [], tool: firstTool = "select" }: Props = $props();

	const registry = createRegistry([penUiPlugin]);

	// svelte-ignore state_referenced_locally
	let nodes = $state.raw<Node[]>(start);
	// svelte-ignore state_referenced_locally
	let edges = $state.raw<Edge[]>(links);
	// svelte-ignore state_referenced_locally
	let tool = $state<CanvasTool>(firstTool);
	let color = $state<PenColor>("ink");
	let level = $state(DEFAULT_BRUSH_LEVEL);

	// From 640px the tool rail stands on the left edge, so the fit leaves it a lane. A phone docks
	// the rail along the bottom, so the lane is there.
	const wide = typeof matchMedia !== "function" || matchMedia("(min-width: 640px)").matches;
	const fitViewOptions = {
		maxZoom: 1.5,
		padding: wide
			? ({ left: "72px", right: "32px", top: "32px", bottom: "32px" } as const)
			: ({ left: "16px", right: "16px", top: "16px", bottom: "80px" } as const),
	};

	const history = createCanvasDispatcher({
		getState: () => ({ nodes, edges }),
		setState: (next) => {
			nodes = next.nodes;
			edges = next.edges;
		},
		onMutated: () => {},
		opDefinitions: [...registry.ops.values()],
	});

	function gesture() {
		history.begin();
		return history.commit;
	}

	function removeSelected() {
		const nodeOps = nodes
			.filter((node) => node.selected)
			.map((node) => ({ kind: "removeNode" as const, nodeId: node.id }));
		const edgeOps = edges
			.filter((edge) => edge.selected)
			.map((edge) => ({ kind: "removeEdge" as const, edgeId: edge.id }));
		history.dispatch([...edgeOps, ...nodeOps]);
	}

	setDiagramEditorContext({
		patchNodeData: (nodeId, data, options) =>
			void history.dispatch(
				{ kind: "patchNode", nodeId, data },
				options?.coalesce ? { coalesceKey: nodeId } : undefined,
			),
		endTextEdit: history.endCoalesce,
		setNodeWidth: (nodeId, width) => void history.dispatch({ kind: "patchNode", nodeId, width }),
		startGesture: gesture,
		patchEdge: () => {},
		removeEdge: (edgeId) => void history.dispatch({ kind: "removeEdge", edgeId }),
		duplicateNode: () => {},
		removeNode: (nodeId) => void history.dispatch({ kind: "removeNode", nodeId }),
		addChildNode: () => {},
		registerStartEdit: () => () => {},
		requestStartEdit: () => {},
	});

	let zoomKeys = $state<ReturnType<typeof CanvasZoomKeys>>();

	function onkeydown(event: KeyboardEvent) {
		const action = resolveEditorKeyAction(
			event,
			nodes.some((node) => node.selected) || edges.some((edge) => edge.selected),
		);
		if (action === "undo") history.undo();
		else if (action === "redo") history.redo();
		else if (action === "delete") removeSelected();
		else if (action === "select-all") nodes = nodes.map((node) => ({ ...node, selected: true }));
		else if (event.key === "Escape") nodes = nodes.map((node) => ({ ...node, selected: false }));
		else if (!action || !zoomKeys?.zoom(action)) {
			const next = resolveToolKey(event);
			if (!next) return;
			tool = next;
		}
		event.preventDefault();
	}

	const labels = {
		toolbar: "Canvas tools",
		style: "Style",
		tools: {
			select: "Select",
			hand: "Hand",
			connect: "Connect",
			frame: "Frame",
			pen: "Pen",
			highlighter: "Highlighter",
			eraser: "Eraser",
			text: "Text",
			rectangle: "Rectangle",
			ellipse: "Ellipse",
			diamond: "Diamond",
			shapes: "Shapes",
			note: "Note",
		},
		colors: {
			ink: "Ink",
			red: "Red",
			blue: "Blue",
			green: "Green",
			amber: "Amber",
			violet: "Violet",
			indigo: "Indigo",
			terra: "Terracotta",
		},
		sizes: ["Small", "Medium", "Large"],
	} as const;
</script>

<!-- The letters bubble up from the focused node or tool button; the group takes no focus itself. -->
<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<div
	class={[
		"h-full w-full overflow-hidden rounded-xl border border-border",
		tool === "connect" && "diagram-connecting",
	]}
	role="group"
	aria-label={name}
	{onkeydown}
>
	<SvelteFlow
		bind:nodes
		bind:edges
		nodeTypes={registry.nodeTypes()}
		fitView={start.length > 0}
		{fitViewOptions}
		minZoom={0.1}
		deleteKey={[]}
		nodesDraggable={tool === "select"}
		elementsSelectable={tool === "select"}
		onnodedragstart={history.begin}
		onnodedragstop={history.commit}
		onbeforeconnect={(link) => {
			history.begin();
			return { ...link, id: crypto.randomUUID() };
		}}
		onconnect={history.commit}
		proOptions={{ hideAttribution: true }}
	>
		<Background />
		{#if isDrawingTool(tool)}
			<PenLayer
				{tool}
				{color}
				size={brushSize(tool, level)}
				{nodes}
				commit={(ops) => history.dispatch(ops)}
				startGesture={gesture}
			/>
		{:else if tool === "frame"}
			<FrameLayer
				onFrame={(rect) => {
					history.dispatch(frameOps(rect, nodes, { type: "group", title: "Frame" }).ops);
					tool = "select";
				}}
			/>
		{/if}
		<CanvasZoomKeys bind:this={zoomKeys} />
		<CanvasToolbar bind:tool bind:color bind:level {labels} />
	</SvelteFlow>
	{#if nodes.length === 0}
		<p class="hint">Drag on the board to draw your first shape.</p>
	{/if}
</div>

<style>
	div {
		position: relative;
	}

	.hint {
		position: absolute;
		/* Above the style bar, which opens halfway down on a wide board. */
		inset: 96px 72px auto;
		color: var(--muted-foreground);
		font-size: 14px;
		text-align: center;
		text-wrap: balance;
		pointer-events: none;
	}
</style>
