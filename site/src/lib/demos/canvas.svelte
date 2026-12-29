<script lang="ts">
	import type { Snippet } from "svelte";
	import type { Edge, Node } from "@xyflow/svelte";
	import type { RawCanvasData } from "@heyramzi/ui/canvas";
	import { buildShapeNode, buildTextNode, PEN_COLORS } from "@heyramzi/ui/canvas/pen/index.js";
	import ToolIcon from "@heyramzi/ui/canvas/components/icons/ToolIcon.svelte";
	import CanvasButton from "@heyramzi/ui/canvas/ui/CanvasButton.svelte";
	import { SectionHeader } from "@heyramzi/ui/components/section-header";
	import * as DropdownMenu from "@heyramzi/ui/shadcn/dropdown-menu";
	import * as Tooltip from "@heyramzi/ui/shadcn/tooltip";
	import CanvasBoard from "#lib/demos/pages/canvas-board.svelte";

	const KINDS = ["rectangle", "ellipse", "diamond"] as const;
	type Ink = (typeof PEN_COLORS)[number];

	// The builder's box is for an empty text, so each one here gets the width of its words.
	const text = (id: string, words: string, x: number, y: number, width: number) => ({
		...buildTextNode({ x, y }, { id, text: words, fontSize: 24 }),
		width,
	});
	const shape = (
		id: string,
		kind: (typeof KINDS)[number],
		label: string,
		color: Ink,
		x: number,
		y: number,
	) => buildShapeNode(kind, { x, y, width: 160, height: 90 }, { id, label, color, filled: true });

	/** A saved board, as a server hands it over. */
	const plan: RawCanvasData = {
		nodes: [
			text("title", "Plan the launch", 108, 0, 184),
			shape("idea", "rectangle", "Write the page", "blue", 0, 70),
			shape("ship", "ellipse", "Send the email", "green", 240, 70),
			text("end", "Read the numbers", 85, 200, 230),
		].map((node) => ({ ...node })),
		edges: [
			{ id: "title-end", source: "title", target: "end", markerEnd: { type: "arrowclosed" } },
		],
	};
	const planNodes = plan.nodes as unknown as Node[];
	const planEdges = plan.edges as unknown as Edge[];

	const hundred = Array.from({ length: 100 }, (_, i) =>
		shape(
			`card-${i}`,
			KINDS[i % 3],
			`Card ${i + 1}`,
			PEN_COLORS[i % PEN_COLORS.length],
			(i % 10) * 200,
			Math.floor(i / 10) * 130,
		),
	) as Node[];

	const long = [
		{
			...shape("long", "rectangle", "Ask the customers who left in March why", "violet", 0, 0),
			width: 280,
			height: 120,
		},
		text("address", "https://example.com/a/long/address/that/never/ends", 0, 160, 480),
	] as Node[];

	let zoom = $state(100);
	let connecting = $state(true);
</script>

{#snippet row(part: Snippet, name: string, use: string)}
	<li class="flex min-w-0 flex-col gap-3">
		<div class="h-[440px] w-full">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet bar(part: Snippet, name: string, use: string)}
	<li class="grid items-center gap-x-8 gap-y-3 @2xl:grid-cols-[14rem_minmax(0,1fr)]">
		<div class="cv-bar w-fit" role="toolbar" aria-label="{name} example">{@render part()}</div>
		<div class="text-sm">
			<p class="font-medium">{name}</p>
			<p class="text-pretty text-muted-foreground">{use}</p>
		</div>
	</li>
{/snippet}

{#snippet zoomBar()}
	<CanvasButton label="Zoom out" shortcut="-" disabled={zoom <= 50} onclick={() => (zoom -= 25)}>
		<ToolIcon name="minus" />
	</CanvasButton>
	<CanvasButton
		label="{zoom}%, fit to view"
		tip="Fit to view"
		shortcut={["shift", "1"]}
		readout
		onclick={() => (zoom = 100)}
	>
		{zoom}%
	</CanvasButton>
	<CanvasButton label="Zoom in" shortcut="+" disabled={zoom >= 200} onclick={() => (zoom += 25)}>
		<ToolIcon name="insert" />
	</CanvasButton>
{/snippet}

{#snippet toggleBar()}
	<CanvasButton label="Connect" pressed={connecting} onclick={() => (connecting = !connecting)}>
		<ToolIcon name="connect" />
	</CanvasButton>
{/snippet}

{#snippet menuBar()}
	<DropdownMenu.Root>
		<DropdownMenu.Trigger>
			{#snippet child({ props })}
				<CanvasButton {...props} label="More actions"><ToolIcon name="more" /></CanvasButton>
			{/snippet}
		</DropdownMenu.Trigger>
		<DropdownMenu.Content>
			<DropdownMenu.Item>Export as PNG</DropdownMenu.Item>
			<DropdownMenu.Item>Version history</DropdownMenu.Item>
		</DropdownMenu.Content>
	</DropdownMenu.Root>
{/snippet}

{#snippet offBar()}
	<CanvasButton label="Undo" shortcut={["mod", "Z"]} disabled>
		<ToolIcon name="undo" />
	</CanvasButton>
{/snippet}

{#snippet busyBar()}
	<CanvasButton label="Expand with AI" tip="Expanding" busy><ToolIcon name="mm-ai" /></CanvasButton>
{/snippet}

{#snippet board()}
	<CanvasBoard name="Launch plan" start={planNodes} links={planEdges} />
{/snippet}

{#snippet pen()}
	<CanvasBoard name="Launch plan with the pen" start={planNodes} links={planEdges} tool="pen" />
{/snippet}

{#snippet empty()}
	<CanvasBoard name="Empty board" tool="rectangle" />
{/snippet}

{#snippet many()}
	<CanvasBoard name="A hundred cards" start={hundred} />
{/snippet}

{#snippet wordy()}
	<CanvasBoard name="Long words" start={long} />
{/snippet}

<div class="@container flex w-full max-w-4xl flex-col gap-12">
	<section id="canvas-kinds" class="flex flex-col gap-5">
		<SectionHeader title="Kinds" />
		<ul class="flex flex-col gap-10">
			{@render row(
				board,
				"Moving things",
				"Drag a card, or select it and press the arrow keys. Delete removes it and Undo brings it back.",
			)}
			{@render row(
				pen,
				"Drawing",
				"The pen, the shapes and the text open a second bar for their style.",
			)}
		</ul>
	</section>

	<section id="canvas-button" class="flex flex-col gap-5">
		<SectionHeader title="Bar button" />
		<Tooltip.Provider>
			<ul class="flex flex-col gap-8">
				{@render bar(
					zoomBar,
					"Icons and a value",
					"The tooltip names the button and its key. The value is a button too.",
				)}
				{@render bar(toggleBar, "On or off", "It stays lit while it's on.")}
				{@render bar(menuBar, "Opens a menu", "It stays lit while the menu is open.")}
				{@render bar(offBar, "Off", "It fades and takes no press.")}
				{@render bar(busyBar, "Busy", "The icon pulses until the work is done.")}
			</ul>
		</Tooltip.Provider>
	</section>

	<section id="canvas-states" class="flex flex-col gap-5">
		<SectionHeader title="States" />
		<ul class="flex flex-col gap-10">
			{@render row(empty, "Empty", "It opens on a drawing tool and says what to do.")}
			{@render row(
				many,
				"A hundred cards",
				"Scroll or pinch to zoom, and drag the board to move it.",
			)}
			{@render row(
				wordy,
				"Long words",
				"They wrap in the shape, and you can make the shape bigger.",
			)}
		</ul>
	</section>
</div>
