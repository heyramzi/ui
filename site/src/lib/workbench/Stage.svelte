<script lang="ts">
	import { tick } from "svelte";
	import { sendTo } from "#lib/playground/link.svelte.js";
	import type { Playground } from "#lib/playground/playground.svelte.js";
	import Frame from "#lib/workbench/Frame.svelte";
	import { itemBySlug, titleOf } from "#lib/workbench/kit.js";
	import type { Played } from "#lib/workbench/recorder.js";
	import type { StageSettings } from "#lib/workbench/stage.svelte.js";
	import StageToolbar from "#lib/workbench/StageToolbar.svelte";

	let {
		slug,
		settings,
		onkeydown,
		onplayed,
		playground,
		live = Boolean(playground),
	}: {
		slug: string;
		settings: StageSettings;
		onkeydown: (event: KeyboardEvent) => void;
		onplayed: (played: Played[]) => void;
		/** Draws the slug's live instance on these values, in place of its demo. */
		playground?: Playground;
		/** True ahead of `playground`, so the frame doesn't load the demo while the values load. */
		live?: boolean;
	} = $props();

	/** The tallest a device frame gets: an iPhone's window, then an iPad's. */
	const DEVICE = { 390: 844, 768: 1024 };
	/** Where a chart or a card reads best. */
	const BEST = 720;
	/** The least height: a small part keeps air round it, and a demo keeps room for its popups. */
	const LEAST = { live: 240, demo: 480 };
	/** What the title above the frame and the toolbar under it take. */
	const EDGE = { side: 24, top: 44, bottom: 72 };

	let room = $state({ w: 0, h: 0 });
	/** The part's own height, as the frame last measured it. */
	let natural = $state(0);

	const side = $derived(room.w < 480 ? 16 : EDGE.side);
	const free = $derived({
		w: Math.max(1, room.w - 2 * side),
		h: Math.max(1, room.h - EDGE.top - EDGE.bottom),
	});
	/** A whole surface, such as a kanban, takes the window it's given. */
	const surface = $derived(!live && itemBySlug(slug)?.layer === "organism");

	const frame = $derived.by(() => {
		const { width } = settings;
		const device = width === "390" || width === "768" ? Number(width) : undefined;
		const w = device ?? (width === "full" || surface ? free.w : Math.min(BEST, free.w));
		const window = DEVICE[device as keyof typeof DEVICE] ?? free.h;
		const tallest = live ? Infinity : Math.max(window, LEAST.demo);
		const least = live ? LEAST.live : LEAST.demo;
		const h = surface ? window : Math.min(tallest, Math.max(least, natural));
		return { w: Math.floor(w), h: Math.floor(h) };
	});
	const fit = $derived(Math.min(1, free.w / frame.w, free.h / frame.h));
	const scale = $derived(settings.zoom === "fit" ? fit : settings.zoom);
	$effect(() => {
		settings.viewport = frame.w;
		settings.scale = scale;
	});

	const src = $derived(
		`/workbench/frame?c=${slug}${settings.examples ? "&examples=1" : ""}${live ? "&play=1" : ""}`,
	);
	const link = $derived(playground && sendTo(playground));

	let view = $state<Frame>();
	export const clear = () => view?.clear();

	let scroller: HTMLElement;
	let box = $state<HTMLElement>();

	/** Zooms round the pointer: what's under it stays under it. */
	async function zoomAt(event: WheelEvent, inside: boolean) {
		if (!(event.ctrlKey || event.metaKey) || !box) return;
		event.preventDefault();
		const was = box.getBoundingClientRect();
		const before = scale;
		// A wheel in the frame counts in the frame's own pixels.
		const at = inside
			? { x: event.clientX, y: event.clientY }
			: { x: (event.clientX - was.left) / before, y: (event.clientY - was.top) / before };
		settings.pinch(event.deltaY);
		await tick();
		const now = box.getBoundingClientRect();
		scroller.scrollLeft += now.left - was.left + at.x * (scale - before);
		scroller.scrollTop += now.top - was.top + at.y * (scale - before);
	}
</script>

<div
	class="relative size-full overflow-hidden bg-background"
	bind:clientWidth={room.w}
	bind:clientHeight={room.h}
>
	<div
		bind:this={scroller}
		class={["size-full", settings.zoom === "fit" ? "overflow-hidden" : "overflow-auto"]}
		onwheel={(event) => zoomAt(event, false)}
	>
		<div
			class="canvas-dots grid min-h-full w-max min-w-full place-items-center"
			style:padding="{EDGE.top}px {side}px {EDGE.bottom}px"
		>
			{#if room.w}
				<div
					bind:this={box}
					class="relative"
					style:width="{frame.w * scale}px"
					style:height="{frame.h * scale}px"
				>
					<p
						class="absolute inset-x-0.5 bottom-full mb-2 flex items-baseline justify-between gap-3 text-xs"
					>
						<span class="truncate font-medium">{titleOf(slug)}</span>
						<span class="shrink-0 text-muted-foreground tabular-nums">{frame.w} × {frame.h}</span>
					</p>
					<div
						class="absolute top-0 left-0 origin-top-left overflow-hidden rounded-xl bg-card shadow-card"
						style:width="{frame.w}px"
						style:height="{frame.h}px"
						style:transform="scale({scale})"
					>
						{#key `${src} ${settings.replays}`}
							<Frame
								bind:this={view}
								{src}
								title="{titleOf(slug)} demo"
								theme={settings.theme}
								speed={Number(settings.speed)}
								{onkeydown}
								onwheel={(event) => zoomAt(event, true)}
								onheight={(height) => (natural = height)}
								{onplayed}
								{link}
							/>
						{/key}
					</div>
				</div>
			{/if}
		</div>
	</div>
	<StageToolbar {settings} />
</div>
