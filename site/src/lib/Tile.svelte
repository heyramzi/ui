<script lang="ts">
	import type { Entry } from "#lib/registry.js";
	import { copyAiContext } from "#lib/ai-context.js";
	import { holdStill, resume } from "#lib/still.js";
	import { ArrowCounterClockwise, ArrowRight, Check, Copy } from "phosphor-svelte";

	/**
	 * One cell of a section's grid. A small demo sits whole in the middle. One that would shrink
	 * under `floor` to fit is pinned to the top at a readable size instead, and its bottom fades
	 * out. `wide` is for a demo that is a whole screen: it keeps a desktop's width and runs off the
	 * cell's right edge. The demo stands still until it's pointed at or replayed.
	 */
	let {
		entry,
		figure,
		href = `/components/${entry.slug}`,
		wide = false,
	}: { entry: Entry; figure: number; href?: string; wide?: boolean } = $props();
	const floor = 0.6;
	// Breathing room the demo keeps from the preview's edges, px.
	const inset = { x: 48, y: 16 };
	let width = $state(0);
	let height = $state(0);
	let card: HTMLDivElement;
	let stage: HTMLDivElement;
	// Lay the demo out at least 480px wide, so a row of six chips shrinks as one row
	// instead of wrapping inside a narrow cell.
	const stageWidth = $derived(wide ? 800 : Math.min(760, Math.max(480, width - inset.x)));
	// The demo's own footprint, unscaled: offset sizes ignore the CSS scale.
	let content = $state({ w: 0, h: 0 });
	let copied = $state(false);
	let run = $state(0);
	let playing = $state(false);
	const measured = $derived(width > 0 && content.h > 0);
	const fit = $derived(
		measured ? Math.min(1, (width - inset.x) / content.w, (height - inset.y) / content.h) : 1,
	);
	const crop = $derived(wide || fit < floor);
	const scale = $derived(
		wide ? 0.7 : crop ? Math.min(1, Math.max(floor, (width - inset.x) / content.w)) : fit,
	);
	// The first sentence, whole. A clamp would cut it mid-word; a full paragraph makes the grid
	// ragged.
	const blurb = $derived(entry.description.match(/^.+?[.!?](?=\s|$)/)?.[0] ?? entry.description);

	$effect(() => {
		void run;
		const measure = () => {
			const kids = [...stage.children] as HTMLElement[];
			const left = Math.min(...kids.map((k) => k.offsetLeft));
			const right = Math.max(...kids.map((k) => k.offsetLeft + k.offsetWidth));
			const w = kids.length ? Math.max(1, right - left) : stageWidth;
			content = { w, h: Math.max(1, stage.offsetHeight) };
		};
		const observer = new ResizeObserver(measure);
		observer.observe(stage);
		for (const kid of stage.children) observer.observe(kid);
		measure();
		return () => observer.disconnect();
	});

	$effect(() => {
		if (!playing) return holdStill(stage);
		resume(stage);
	});

	$effect(() => {
		const play = () => (playing = true);
		const rest = () => (playing = card.matches(":hover, :focus-within"));
		card.addEventListener("pointerenter", play);
		card.addEventListener("pointerleave", rest);
		card.addEventListener("focusin", play);
		card.addEventListener("focusout", rest);
		// A finger never leaves the card, so a replay on touch stops by itself.
		const timer = run ? setTimeout(rest, 4000) : undefined;
		return () => {
			clearTimeout(timer);
			card.removeEventListener("pointerenter", play);
			card.removeEventListener("pointerleave", rest);
			card.removeEventListener("focusin", play);
			card.removeEventListener("focusout", rest);
		};
	});

	function replay() {
		playing = true;
		run++;
	}

	async function copy() {
		if (await copyAiContext(entry)) {
			copied = true;
			setTimeout(() => (copied = false), 1600);
		}
	}

	const action =
		"relative z-10 grid size-8 place-items-center rounded-(--radius-lg) text-muted-foreground transition-[opacity,color,background-color] duration-(--duration-quick) hover:bg-foreground/6 hover:text-foreground any-pointer-coarse:size-11";
</script>

<!-- A div, not a link: a demo holds its own links, and nested links break hydration. The cell
     draws its right and bottom hairline only, and the grid clips the outer ones. -->
<div
	bind:this={card}
	class="hover-row group relative flex min-w-0 flex-col border-r border-b border-border transition-colors duration-(--duration-quick) hover:bg-card has-[a:focus-visible]:bg-card has-[a:focus-visible]:shadow-(--ring-focus-inset)"
>
	<div class="flex h-14 items-center pr-3.5 pl-6 pt-2">
		<span class="mr-auto font-mono text-xs text-muted-foreground tabular-nums">
			Fig. {String(figure).padStart(2, "0")}
		</span>
		<button type="button" class="row-action {action}" aria-label="Copy" title="Copy" onclick={copy}>
			{#if copied}
				<Check aria-hidden="true" class="size-4 text-emerald-500" />
			{:else}
				<Copy aria-hidden="true" class="size-4" />
			{/if}
		</button>
		<button
			type="button"
			class={action}
			aria-label="Replay {entry.title}"
			title="Replay"
			onclick={replay}
		>
			<ArrowCounterClockwise aria-hidden="true" class="size-4" />
		</button>
	</div>
	<div class="relative h-60 overflow-hidden" bind:clientWidth={width} bind:clientHeight={height}>
		<!-- Hidden until measured, so a demo never shows at one size and then jumps to another. -->
		<div
			class={[
				"pointer-events-none absolute inset-0 transition-opacity duration-(--duration-quick)",
				crop && "mask-b-from-70%",
				!measured && "opacity-0",
			]}
			aria-hidden="true"
			inert
		>
			<!-- Until its first replay a chart skips its entrance, which it reads off this token. -->
			<div
				class={[
					"absolute flex justify-center",
					!run && "**:[--chart-motion-reveal:0ms]",
					wide
						? "left-6 top-2 origin-top-left *:w-full"
						: crop
							? "left-1/2 top-2 origin-top -translate-x-1/2"
							: "left-1/2 top-1/2 origin-center -translate-1/2",
				]}
				style="width:{stageWidth}px; scale:{scale}"
				bind:this={stage}
			>
				{#key run}<entry.component />{/key}
			</div>
		</div>
	</div>
	<div class="flex flex-1 flex-col gap-1.5 px-6 pt-5 pb-6">
		<a
			{href}
			class="flex items-baseline justify-between gap-4 text-lg leading-6 font-semibold tracking-tight outline-none after:absolute after:inset-0"
		>
			<span class="min-w-0 truncate">{entry.title}</span>
			<span
				aria-hidden="true"
				class="flex shrink-0 items-center gap-1.5 text-(length:--text-control) font-medium tracking-normal text-muted-foreground transition-colors duration-(--duration-quick) group-hover:text-foreground"
			>
				Docs <ArrowRight aria-hidden="true" class="size-3.5" />
			</span>
		</a>
		<p class="text-pretty text-(length:--text-control) leading-5 text-muted-foreground">{blurb}</p>
	</div>
</div>
