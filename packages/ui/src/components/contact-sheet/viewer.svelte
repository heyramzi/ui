<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import { Dialog as DialogPrimitive } from "bits-ui";
	import { CaretLeft, CaretRight, DownloadSimple, X } from "phosphor-svelte";
	import LiveRegion from "#src/lib/live-region.svelte";
	import { safeHref } from "#src/lib/safe-href.js";
	import { Button } from "#src/ui/button/index.js";
	import * as Dialog from "#src/ui/dialog/index.js";
	import * as Tooltip from "#src/ui/tooltip/index.js";
	import type { ContactSheetLabels } from "#src/components/contact-sheet/labels.js";
	import SlideImage from "#src/components/contact-sheet/slide-image.svelte";
	import type { RenderedSlide } from "#src/components/contact-sheet/types.js";

	// =========================
	// TYPES
	// =========================
	interface Props {
		title: string;
		slides: RenderedSlide[];
		/** As CSS: "4 / 5". */
		ratio: string;
		text: ContactSheetLabels;
		index: number | null;
		/** The tile a slide was opened from. Focus goes to the last one seen. */
		focusTile: (index: number) => HTMLElement | null | undefined;
	}

	// =========================
	// PROPS
	// =========================
	let { title, slides, ratio, text, index = $bindable(), focusTile }: Props = $props();

	// =========================
	// STATE
	// =========================
	let content = $state<HTMLElement | null>(null);
	let track = $state<HTMLElement | null>(null);
	let strip = $state<HTMLElement | null>(null);
	/** The last slide on show: it stays drawn while the closing viewer fades. */
	let shown = $state(0);

	// =========================
	// DERIVED
	// =========================
	const open = $derived(index !== null && index in slides);
	const slide = $derived(slides[shown]);
	const last = $derived(slides.length - 1);

	// =========================
	// EFFECTS
	// =========================
	$effect.pre(() => {
		if (index !== null && index in slides) shown = index;
	});

	// Keys, arrows and thumbnails jump: an animated step trails behind a held key.
	$effect(() => {
		if (track && onTrack(track) !== shown) pin(track);
	});

	$effect(() => {
		const thumb = strip?.children[shown];
		if (!strip || !(thumb instanceof HTMLElement)) return;
		strip.scrollLeft = thumb.offsetLeft - (strip.clientWidth - thumb.offsetWidth) / 2;
		if (strip.contains(document.activeElement)) thumb.focus({ preventScroll: true });
	});

	// =========================
	// FUNCTIONS
	// =========================
	const onTrack = (el: HTMLElement) => Math.round(el.scrollLeft / el.clientWidth);
	const pin = (el: HTMLElement) => (el.scrollLeft = shown * el.clientWidth);

	function go(to: number) {
		keepFocus();
		index = Math.min(Math.max(to, 0), last);
	}

	/** A button on a slide goes away with it, and a dialog that lost its focus can't hear Esc. */
	function keepFocus() {
		if (track?.contains(document.activeElement)) track.focus({ preventScroll: true });
	}

	/** A resize changes the page width under the scroll position. */
	function hold(el: HTMLElement) {
		const watch = new ResizeObserver(() => pin(el));
		watch.observe(el);
		return () => watch.disconnect();
	}

	/** The swipe order's own keys. */
	const moves: Record<string, () => number> = {
		ArrowRight: () => shown + 1,
		ArrowLeft: () => shown - 1,
		Home: () => 0,
		End: () => last,
	};

	function onkeydown(event: KeyboardEvent) {
		const move = moves[event.key];
		if (!open || !move || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
		event.preventDefault();
		go(move());
	}

	function returnFocus(event: Event) {
		const tile = focusTile(shown);
		if (!tile) return;
		event.preventDefault();
		tile.focus();
	}
</script>

<svelte:window {onkeydown} />

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
{#snippet arrow(label: string, Icon: typeof CaretLeft, to: number)}
	<!-- `aria-disabled` and not `disabled`, which would drop the focus at the last slide. -->
	<Button
		variant="outline"
		size="lg"
		icon
		aria-label={label}
		aria-disabled={to < 0 || to > last || undefined}
		onclick={() => go(to)}
		class="relative max-sm:hidden"
	>
		<Icon aria-hidden="true" />
	</Button>
{/snippet}

<Dialog.Root
	bind:open={
		() => open,
		(next) => {
			if (!next) index = null;
		}
	}
>
	<Dialog.Portal>
		<!-- The canvas is the backdrop, so it only fades, and what's on it does the growing. -->
		<Dialog.Overlay class="bg-background backdrop-blur-none" />
		<!-- WHY bits-ui and not `Dialog.Content`: that one is a card in the middle of the window, and
		     a slide being checked takes all of it. -->
		<DialogPrimitive.Content
			bind:ref={content}
			data-slot="contact-sheet-viewer"
			class="t-modal fixed inset-0 z-50 flex flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] text-foreground outline-none"
			onOpenAutoFocus={(event) => {
				event.preventDefault();
				content?.focus();
			}}
			onCloseAutoFocus={returnFocus}
		>
			<header class="flex h-14 shrink-0 items-center gap-1 ps-4 pe-2 sm:pe-3">
				<Dialog.Title class="min-w-0 truncate text-sm">{title}</Dialog.Title>
				<span aria-hidden="true" class="ms-2 me-auto text-sm text-muted-foreground tabular-nums">
					{shown + 1}/{slides.length}
				</span>
				{#if slide?.download}
					<Tooltip.Root>
						<Tooltip.Trigger>
							{#snippet child({ props })}
								<Button
									{...props}
									variant="ghost"
									icon
									href={safeHref(slide.src)}
									download={slide.download}
									aria-label={text.download(slide.n)}
								>
									<DownloadSimple aria-hidden="true" />
								</Button>
							{/snippet}
						</Tooltip.Trigger>
						<Tooltip.Content>{text.download(slide.n)}</Tooltip.Content>
					</Tooltip.Root>
				{/if}
				<Dialog.Close>
					{#snippet child({ props })}
						<Button {...props} variant="ghost" icon aria-label={text.close}>
							<X aria-hidden="true" />
						</Button>
					{/snippet}
				</Dialog.Close>
			</header>

			<div
				class="relative grid min-h-0 flex-1 grid-flow-col place-content-center place-items-center gap-4 [--sides:0px] [container-type:size] sm:[--sides:8.5rem]"
			>
				<!-- A press beside the slide closes too. Esc and the X do it for everyone else. -->
				<button
					type="button"
					aria-hidden="true"
					tabindex="-1"
					class="absolute inset-0 cursor-zoom-out outline-none"
					onclick={() => (index = null)}
				></button>
				{#if slides.length > 1}{@render arrow(text.previous, CaretLeft, shown - 1)}{/if}
				<!-- A scroller, so a finger swipes the set the way the feed will, seams included. Its width
				     is a whole even number, or a sliver of the next slide shows down one side. -->
				<!-- svelte-ignore a11y_no_noninteractive_tabindex: browsers make a scroller a Tab stop, so it
				     gets a name -->
				<div
					bind:this={track}
					role="group"
					aria-label={title}
					tabindex="0"
					{@attach hold}
					class="relative flex w-[min(100cqw-var(--sides),100cqh*var(--ratio))] snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain bg-card [scrollbar-width:none] supports-[width:round(down,1px,1px)]:w-[round(down,min(100cqw-var(--sides),100cqh*var(--ratio)),2px)] sm:rounded-lg sm:not-focus-visible:shadow-raised"
					style:aspect-ratio={ratio}
					style:--ratio={ratio}
					onscroll={(event) => {
						if (open) go(onTrack(event.currentTarget));
					}}
				>
					{#each slides as page, i (page.n)}
						<div class="relative size-full shrink-0 snap-center snap-always" inert={i !== shown}>
							<img
								src={page.thumb}
								alt=""
								loading="lazy"
								class="absolute inset-0 size-full object-contain"
							/>
							<!-- The full render of the open slide and its neighbours. Until it lands, the
							     small one holds the place. -->
							{#if Math.abs(i - shown) <= 1}
								<SlideImage
									src={page.src}
									alt={text.slide(title, page.n)}
									loading="eager"
									class="absolute inset-0 size-full object-contain"
								>
									{#snippet fallback(retry)}
										<div
											class="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-card p-4 text-sm"
										>
											<p role="alert">{text.notLoaded}</p>
											<Button
												variant="outline"
												size="sm"
												onclick={() => {
													keepFocus();
													retry();
												}}
											>
												{text.retry}
											</Button>
										</div>
									{/snippet}
								</SlideImage>
							{/if}
						</div>
					{/each}
				</div>
				{#if slides.length > 1}{@render arrow(text.next, CaretRight, shown + 1)}{/if}
			</div>

			{#if slides.length > 1}
				<div
					bind:this={strip}
					class="mx-auto flex max-w-full shrink-0 gap-2 overflow-x-auto p-4 [scrollbar-width:none]"
				>
					{#each slides as thumb, i (thumb.n)}
						<!-- One Tab stop: the arrow keys already walk the rest. -->
						<button
							type="button"
							tabindex={i === shown ? 0 : -1}
							aria-label={text.open(thumb.n)}
							aria-current={i === shown ? "true" : undefined}
							onclick={() => go(i)}
							class="h-12 shrink-0 overflow-hidden rounded-sm bg-muted opacity-60 outline-offset-2 outline-brand hover:opacity-100 focus-visible:shadow-(--ring-focus) aria-[current=true]:opacity-100 aria-[current=true]:outline-2 any-pointer-coarse:h-14"
							style:aspect-ratio={ratio}
						>
							<SlideImage src={thumb.thumb} alt="" class="size-full object-cover">
								{#snippet fallback()}
									<span class="text-xs text-muted-foreground tabular-nums">{thumb.n}</span>
								{/snippet}
							</SlideImage>
						</button>
					{/each}
				</div>
			{/if}

			<LiveRegion message={text.position(shown + 1, slides.length)} />
		</DialogPrimitive.Content>
	</Dialog.Portal>
</Dialog.Root>
