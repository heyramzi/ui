<script lang="ts" module>
	import type { Snippet } from "svelte";
	import type { Entry } from "#lib/registry.js";

	import { exampleEntry, type LoadedExample } from "#lib/examples/index.js";

	/** One look at a part: its tab in the bar, and the demo, code and prompt behind it. Copy prompt
	 *  shows `tag` and is named by `what`, which holds the tag's words for a voice user. */
	export type Variant = {
		name: string;
		title: string;
		tag: string;
		what: string;
		entry: Entry;
		/** The prompt, where it isn't built from the entry. */
		prompt?: string;
		/** Drawn instead of the entry's component: the part on the settings someone turned. */
		live?: Snippet;
	};

	/** A named example of a part, as a variant. */
	export const exampleVariant = (part: Entry, example: LoadedExample): Variant => ({
		name: example.name,
		title: example.title,
		tag: example.title,
		what: `${example.title} for ${part.title}`,
		entry: exampleEntry(part, example),
	});
</script>

<script lang="ts">
	import { buildAiContext } from "#lib/ai-context.js";
	import BandFrame from "#lib/BandFrame.svelte";
	import CopyPrompt from "#lib/CopyPrompt.svelte";
	import { scrollFocus } from "#lib/scroll-focus.js";
	import { SegmentedFilter } from "@heyramzi/ui/components/segmented";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { ArrowCounterClockwise } from "phosphor-svelte";
	import { prefersReducedMotion } from "svelte/motion";

	let {
		variants,
		id,
		height = 240,
		label = "View",
		picked = $bindable(),
		below,
		enterOnSight = false,
	}: {
		variants: Variant[];
		id?: string;
		height?: number;
		label?: string;
		/** The variant on show. The first one until somebody picks. */
		picked?: string;
		/** A second panel under the preview. */
		below?: Snippet;
		/** Plays the entrance again as the preview scrolls into view, for a page of many charts. */
		enterOnSight?: boolean;
	} = $props();

	const views = [
		{ value: "preview", label: "Preview" },
		{ value: "code", label: "Code" },
		{ value: "prompt", label: "Prompt" },
	] as const;

	let tab = $state<(typeof views)[number]["value"]>("preview");
	let run = $state(0);
	const shown = $derived(variants.find((variant) => variant.name === picked) ?? variants[0]);
	const options = $derived(variants.map(({ name, title }) => ({ value: name, label: title })));
	const Demo = $derived(shown.entry.component);
	// `height` is the whole demo's. One example, or the part on its own, sits in a smaller stage.
	const stage = $derived(shown === variants[0] && !shown.live ? height : Math.min(height, 320));

	function replay() {
		tab = "preview";
		run++;
	}

	/** One replay, the first time a preview that mounted below the fold reaches the window. */
	let seen = false;
	function sight(node: HTMLElement) {
		if (!enterOnSight || seen || prefersReducedMotion.current) return;
		// The observer's first report says where the preview is as it mounts.
		let away = false;
		const observer = new IntersectionObserver(([entry]) => {
			if (!entry.isIntersecting) {
				away = true;
				return;
			}
			seen = true;
			observer.disconnect();
			if (away) run++;
		});
		observer.observe(node);
		return () => observer.disconnect();
	}
</script>

<BandFrame {id} {below}>
	{#snippet band()}
		<SegmentedFilter options={views} bind:value={tab} ariaLabel={label} block={false} />
		{#if options.length > 1}
			<!-- Beside the tabs where the bar is wide enough, on a row of its own where it isn't. -->
			<SegmentedFilter
				{options}
				value={shown.name}
				onValueChange={(name) => (picked = name)}
				ariaLabel="Example"
				variant="underline"
				max={variants.length}
				block={false}
				class="px-2 [--color-border:transparent] @max-3xl:order-last @max-3xl:w-full @3xl:flex-1"
			/>
		{/if}
		<div class="ml-auto flex items-center gap-1">
			<Button variant="ghost" icon aria-label="Replay" title="Replay" onclick={replay}>
				<ArrowCounterClockwise aria-hidden="true" />
			</Button>
			<CopyPrompt
				value={() => shown.prompt ?? buildAiContext(shown.entry)}
				what={shown.what}
				tag={shown.tag}
				compact
			/>
		</div>
	{/snippet}

	{#if tab === "preview"}
		<div
			data-demo-stage
			class="grid grid-cols-1 place-items-center overflow-x-auto px-4 py-10 sm:px-10 sm:py-14"
			style="min-height:{stage}px"
			{@attach scrollFocus}
			{@attach sight}
		>
			{#key `${shown.name} ${run}`}
				<!-- A chart redraws at the first setting turned, without its entrance. Replay plays it. -->
				<div
					class={[
						"flex w-full min-w-0 justify-center",
						shown.live && !run && "**:[--chart-motion-reveal:0ms]",
					]}
				>
					{#if shown.live}{@render shown.live()}{:else}<Demo />{/if}
				</div>
			{/key}
		</div>
	{:else}
		{#await import("#lib/ViewerCode.svelte") then { default: ViewerCode }}
			{#if tab === "code"}
				<ViewerCode source={shown.entry.source} {height} />
			{:else if shown.prompt}
				<ViewerCode source={shown.prompt} lang="markdown" {height} />
			{:else}
				{#await buildAiContext(shown.entry) then prompt}
					<ViewerCode source={prompt} lang="markdown" {height} />
				{/await}
			{/if}
		{/await}
	{/if}
</BandFrame>
