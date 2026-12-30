<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import { DownloadSimple } from "phosphor-svelte";
	import type { ClassValue } from "svelte/elements";
	import { safeHref } from "#src/lib/safe-href.js";
	import { Button } from "#src/ui/button/index.js";
	import { slideAspect } from "#src/components/contact-sheet/aspect.js";
	import { resolveLabels, type ContactSheetLabels } from "#src/components/contact-sheet/labels.js";
	import SlideImage from "#src/components/contact-sheet/slide-image.svelte";
	import type { RenderedSlide } from "#src/components/contact-sheet/types.js";
	import Viewer from "#src/components/contact-sheet/viewer.svelte";

	// =========================
	// TYPES
	// =========================
	interface Props {
		/** The set's name: the viewer's heading and the start of each picture's description. */
		title: string;
		/** In swipe order. */
		slides: RenderedSlide[];
		/** The shape every slide shares: "4:5", "9:16", "1:1", "16:9". */
		preset?: string;
		/** The slide open in the viewer, by its place in `slides`. `null` when it's closed. */
		index?: number | null;
		labels?: Partial<ContactSheetLabels>;
		class?: ClassValue;
	}

	// =========================
	// PROPS
	// =========================
	let {
		title,
		slides,
		preset = "4:5",
		index = $bindable(null),
		labels,
		class: className,
	}: Props = $props();

	// =========================
	// STATE
	// =========================
	const tiles: (HTMLButtonElement | null)[] = $state([]);

	// =========================
	// DERIVED
	// =========================
	const text = $derived(resolveLabels(labels));
	const ratio = $derived(slideAspect(preset));
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
<!-- 3 in a row is the count Ramzi asked for on a desktop pane, so it's a count and not a tile
     width. A phone gets 2, where 3 would be too small to read. -->
<div class={["@container", className]}>
	<ol class="grid grid-cols-2 gap-x-3 gap-y-2 @md:grid-cols-3 @2xl:gap-x-4">
		{#each slides as slide, i (slide.n)}
			<li class="hover-row min-w-0">
				<!-- The box has its shape before the picture does: a lazy image 0px wide never loads. -->
				<button
					bind:this={tiles[i]}
					type="button"
					class="t-lift block w-full cursor-zoom-in overflow-hidden rounded-lg bg-muted shadow-card focus-visible:shadow-(--ring-focus) focus-visible:outline-hidden"
					style:aspect-ratio={ratio}
					onclick={() => (index = i)}
				>
					<span class="sr-only">{text.open(slide.n)}</span>
					<SlideImage src={slide.thumb} alt="" class="size-full object-cover">
						{#snippet fallback()}
							<span class="grid size-full place-items-center p-2 text-xs text-muted-foreground">
								{text.notLoaded}
							</span>
						{/snippet}
					</SlideImage>
				</button>
				<!-- Under the picture: slides print a logo and a page number in their own corners. The
				     margin puts the glyph, not its button, on the tile's edge. -->
				<div class="flex min-h-9 items-center justify-between any-pointer-coarse:min-h-11">
					<span aria-hidden="true" class="ps-0.5 text-xs text-muted-foreground tabular-nums">
						{slide.n}
					</span>
					{#if slide.download}
						<Button
							variant="ghost"
							size="sm"
							icon
							href={safeHref(slide.src)}
							download={slide.download}
							aria-label={text.download(slide.n)}
							title={text.download(slide.n)}
							class="row-action -me-1.5 text-muted-foreground any-pointer-coarse:-me-3"
						>
							<DownloadSimple aria-hidden="true" />
						</Button>
					{/if}
				</div>
			</li>
		{/each}
	</ol>
</div>

<Viewer {title} {slides} {ratio} {text} bind:index focusTile={(i) => tiles[i]} />
