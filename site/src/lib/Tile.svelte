<script lang="ts">
	import type { Entry } from "#lib/registry.js";
	import { copyAiContext } from "#lib/ai-context.js";
	import { Check, Copy } from "phosphor-svelte";

	/**
	 * A small demo sits whole in the middle. One that would shrink under `floor` to fit is pinned to
	 * the top at a readable size instead, and its bottom fades out. `wide` is for a demo that is a
	 * whole screen: it keeps a desktop's width and runs off the tile's right edge.
	 */
	let {
		entry,
		href = `/components/${entry.slug}`,
		wide = false,
	}: { entry: Entry; href?: string; wide?: boolean } = $props();
	const floor = 0.6;
	// Breathing room the demo keeps from the preview's edges, px.
	const inset = 48;
	let width = $state(0);
	let height = $state(0);
	let stage: HTMLDivElement;
	// Lay the demo out at least 480px wide, so a row of six chips shrinks as one row
	// instead of wrapping inside a narrow tile.
	const stageWidth = $derived(wide ? 800 : Math.min(760, Math.max(480, width - inset)));
	// The demo's own footprint, unscaled: offset sizes ignore the CSS scale.
	let content = $state({ w: 0, h: 0 });
	let copied = $state(false);
	const measured = $derived(width > 0 && content.h > 0);
	const fit = $derived(
		measured ? Math.min(1, (width - inset) / content.w, (height - inset) / content.h) : 1,
	);
	const crop = $derived(wide || fit < floor);
	const scale = $derived(
		wide ? 0.7 : crop ? Math.min(1, Math.max(floor, (width - inset) / content.w)) : fit,
	);
	// The first sentence, whole. A clamp would cut it mid-word; a full paragraph makes the grid
	// ragged.
	const blurb = $derived(entry.description.match(/^.+?[.!?](?=\s|$)/)?.[0] ?? entry.description);

	$effect(() => {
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

	async function copy(e: MouseEvent) {
		e.preventDefault();
		e.stopPropagation();
		if (await copyAiContext(entry)) {
			copied = true;
			setTimeout(() => (copied = false), 1600);
		}
	}
</script>

<!-- A div, not a link: a demo holds its own links, and nested links break hydration.
     Preview and caption share one bordered surface, split by a hairline. -->
<div
	class="group relative flex min-w-0 flex-col overflow-hidden rounded-(--radius-xl) border border-border bg-card transition-[border-color] duration-(--duration-quick) hover:border-foreground/20"
>
	<div
		class="relative h-56 overflow-hidden border-b border-border"
		bind:clientWidth={width}
		bind:clientHeight={height}
	>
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
			<div
				class={[
					"absolute flex justify-center",
					wide
						? "left-6 top-6 origin-top-left *:w-full"
						: crop
							? "left-1/2 top-6 origin-top -translate-x-1/2"
							: "left-1/2 top-1/2 origin-center -translate-1/2",
				]}
				style="width:{stageWidth}px; scale:{scale}"
				bind:this={stage}
			>
				<entry.component />
			</div>
		</div>
		<button
			type="button"
			class="absolute right-2 top-2 z-10 grid size-8 place-items-center rounded-(--radius-lg) text-muted-foreground opacity-0 transition-[opacity,color,background-color] duration-(--duration-quick) hover:bg-muted hover:text-foreground focus-visible:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100"
			aria-label="Copy"
			title="Copy"
			onclick={copy}
		>
			{#if copied}<Check aria-hidden="true" class="size-4 text-emerald-500" />{:else}<Copy
					aria-hidden="true"
					class="size-4"
				/>{/if}
		</button>
	</div>
	<div class="flex flex-1 flex-col gap-1 px-4 py-3.5">
		<a {href} class="text-sm font-medium leading-5 after:absolute after:inset-0">
			{entry.title}
		</a>
		<p class="text-pretty text-[13px] leading-5 text-muted-foreground">{blurb}</p>
	</div>
</div>
