<script lang="ts">
	import { sendTo } from "#lib/playground/link.svelte.js";
	import type { Playground } from "#lib/playground/playground.svelte.js";
	import Frame from "#lib/workbench/Frame.svelte";
	import { titleOf } from "#lib/workbench/kit.js";
	import type { Played } from "#lib/workbench/recorder.js";
	import type { StageSettings } from "#lib/workbench/stage.svelte.js";

	let {
		slug,
		settings,
		onkeydown,
		onplayed,
		playground,
	}: {
		slug: string;
		settings: StageSettings;
		onkeydown: (event: KeyboardEvent) => void;
		onplayed: (played: Played[]) => void;
		/** Draws the slug's live instance on these values, in place of its demo. */
		playground?: Playground;
	} = $props();

	/** The tallest a sized frame gets: an iPhone's window, then an iPad's. */
	const TALLEST = { 390: 844, 768: 1024 };
	const GUTTER = 16;

	let room = $state({ w: 0, h: 0 });
	const full = $derived(settings.width === "full");
	// A frame wider than the stage is drawn smaller, so its own viewport stays the width asked for.
	const frame = $derived.by(() => {
		if (settings.width === "full") return { w: room.w, h: room.h, scale: 1 };
		const w = Number(settings.width) as keyof typeof TALLEST;
		const scale = Math.min(1, (room.w - 2 * GUTTER) / w);
		return { w, h: Math.min(TALLEST[w], (room.h - 2 * GUTTER) / scale), scale };
	});
	$effect(() => {
		settings.viewport = Math.round(frame.w);
	});

	const src = $derived(
		`/workbench/frame?c=${slug}${settings.examples ? "&examples=1" : ""}${playground ? "&play=1" : ""}`,
	);
	const link = $derived(playground && sendTo(playground));

	let view = $state<Frame>();
	export const clear = () => view?.clear();
</script>

<div
	class="canvas-dots relative size-full overflow-hidden bg-background"
	bind:clientWidth={room.w}
	bind:clientHeight={room.h}
>
	{#if room.w}
		<div
			class={[
				"absolute top-1/2 left-1/2 overflow-hidden bg-card",
				!full && "rounded-xl shadow-card",
			]}
			style:width="{frame.w}px"
			style:height="{frame.h}px"
			style:transform="translate(-50%, -50%) scale({frame.scale})"
		>
			{#key `${src} ${settings.replays}`}
				<Frame
					bind:this={view}
					{src}
					title="{titleOf(slug)} demo"
					theme={settings.theme}
					speed={Number(settings.speed)}
					{onkeydown}
					{onplayed}
					{link}
				/>
			{/key}
		</div>
	{/if}
</div>
