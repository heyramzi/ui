<script lang="ts">
	import { SuccessCheck } from "#src/components/success-check/index.js";
	import { Spotlight } from "#src/effects/spotlight/index.js";
	import { Button } from "#src/ui/button/index.js";
	import { X } from "phosphor-svelte";
	import { untrack } from "svelte";
	import type { Strings, TourCardProps } from "#src/onboarding/types.js";

	// The default card body. The engine hands it the attribute bags that wire it to the machine.
	let {
		step,
		intro,
		index,
		total,
		next,
		back,
		close,
		strings,
		ending,
		titleAttrs,
		bodyAttrs,
	}: TourCardProps & {
		strings: Strings;
		/** The person pressed Done. The check takes the card's place for a beat. */
		ending: boolean;
	} = $props();

	const last = $derived(index === total - 1);

	let words = $state<HTMLElement | null>(null);
	let before = untrack(() => ({ index, step }));
	let leaving = $state.raw<{ step: TourCardProps["step"]; from: string } | null>(null);
	let backward = $state(false);

	// The old words fade as the new ones arrive. They leave from the opacity they had, so a quick
	// second press doesn't flash them back to full.
	$effect.pre(() => {
		if (index === before.index) return;
		leaving = { step: before.step, from: words ? getComputedStyle(words).opacity : "1" };
		backward = index < before.index;
		before = { index, step };
	});
</script>

{#snippet picture(src: string)}
	<div class="p-1.5 pb-0">
		<img
			{src}
			alt=""
			class="aspect-video w-full rounded-[calc(var(--radius-xl)-0.375rem)] object-cover outline -outline-offset-1 outline-black/10 dark:outline-white/10"
		/>
	</div>
{/snippet}

{#snippet skip(tone: string)}
	<Button
		onclick={close}
		variant="ghost"
		size="sm"
		icon
		class={["-mt-1 -mr-1.5", tone]}
		aria-label={strings.skip}
	>
		<X aria-hidden="true" weight="bold" />
	</Button>
{/snippet}

<div class="tour-body relative" data-ending={ending || undefined}>
	{#if intro && !step.image}
		<div
			class="bg-ink text-paper relative flex h-44 items-end overflow-hidden rounded-t-[inherit] p-5"
		>
			<div class="absolute inset-0 -scale-x-100">
				<Spotlight class="top-1/2 left-1/2 w-[170%] max-w-none" />
			</div>
			<div class="absolute top-4 right-4">
				{@render skip("text-paper/70 hover:bg-paper/10 hover:text-paper")}
			</div>
			<h2 {...titleAttrs} class="relative text-2xl font-semibold tracking-tight text-balance">
				{step.title}
			</h2>
		</div>
		<p {...bodyAttrs} class="text-muted-foreground p-5 pb-4 text-sm text-pretty">{step.body}</p>
	{:else}
		<div class="absolute top-0 right-0 z-10 p-4">
			{@render skip(
				step.image ? "bg-popover/90 text-foreground hover:bg-popover" : "text-muted-foreground",
			)}
		</div>
		{#key index}
			<div class="tour-words" data-backward={backward || undefined} bind:this={words}>
				{#if step.image}{@render picture(step.image)}{/if}
				<div class="flex flex-col gap-1.5 p-4 pb-3">
					<h2
						{...titleAttrs}
						class={[
							"pr-8 font-semibold leading-snug text-balance",
							intro ? "text-base" : "text-sm",
						]}
					>
						{step.title}
					</h2>
					<p {...bodyAttrs} class="text-muted-foreground text-sm text-pretty">{step.body}</p>
				</div>
			</div>
		{/key}
		{#if leaving}
			{#key leaving}
				<div
					class="tour-words-leaving absolute inset-x-0 top-0"
					data-backward={backward || undefined}
					style:--from={leaving.from}
					aria-hidden="true"
					onanimationend={() => (leaving = null)}
				>
					{#if leaving.step.image}{@render picture(leaving.step.image)}{/if}
					<div class="flex flex-col gap-1.5 p-4 pb-3">
						<div class="pr-8 text-sm font-semibold leading-snug text-balance">
							{leaving.step.title}
						</div>
						<p class="text-muted-foreground text-sm text-pretty">{leaving.step.body}</p>
					</div>
				</div>
			{/key}
		{/if}
	{/if}
</div>
<div
	class={[
		"tour-foot bg-popover flex items-center justify-between gap-3",
		intro ? "px-5 pb-5" : "px-4 pb-4",
	]}
	data-ending={ending || undefined}
>
	{#if total > 1}
		<div role="img" aria-label={strings.progress(index + 1, total)} class="flex items-center gap-1">
			{#each { length: total } as _, i (i)}
				<span class="bg-border h-1 w-4 overflow-hidden rounded-full">
					<span
						class="tour-fill bg-foreground block size-full"
						data-on={i <= index || undefined}
					></span>
				</span>
			{/each}
		</div>
	{:else}
		<span></span>
	{/if}
	<div class="flex items-center gap-2">
		{#if back}
			<Button onclick={back} variant="ghost" size="sm">{strings.back}</Button>
		{/if}
		{#if next}
			<Button onclick={next} size="sm">{last ? strings.done : strings.next}</Button>
		{/if}
	</div>
</div>
{#if ending}
	<div class="absolute inset-0 grid place-items-center">
		<SuccessCheck />
	</div>
{/if}

<style>
	@layer theme, base, components, utilities;

	@layer components {
		.tour-body,
		.tour-foot {
			transition: opacity var(--duration-quick) var(--ease-smooth-out);
		}
		.tour-body[data-ending],
		.tour-foot[data-ending] {
			opacity: 0;
			pointer-events: none;
		}

		.tour-words,
		.tour-words-leaving {
			--aside: var(--distance-medium);
		}
		.tour-words[data-backward],
		.tour-words-leaving[data-backward] {
			--aside: calc(var(--distance-medium) * -1);
		}
		.tour-words {
			transition:
				opacity var(--duration-slow) var(--ease-smooth-out),
				translate var(--duration-slow) var(--ease-smooth-out);
		}
		@starting-style {
			.tour-words {
				opacity: 0;
				translate: var(--aside) 0;
			}
		}
		.tour-words-leaving {
			animation: tour-words-leave var(--duration-quick) var(--ease-smooth-out) both;
		}

		/* The card's height is still easing, so the buttons ride its bottom edge. */
		.tour-foot {
			position: relative;
			translate: 0 calc(var(--tour-height) - var(--tour-fit, var(--tour-height)));
		}

		.tour-fill {
			transform: scaleX(0);
			transform-origin: left;
			transition: transform var(--duration-slow) var(--ease-smooth-out);
		}
		.tour-fill[data-on] {
			transform: scaleX(1);
		}

		@media (prefers-reduced-motion: reduce) {
			.tour-words,
			.tour-words-leaving {
				--aside: 0px !important;
			}
			.tour-fill {
				transition: none;
			}
		}
	}

	@keyframes tour-words-leave {
		from {
			opacity: var(--from, 1);
		}
		to {
			opacity: 0;
			translate: calc(var(--aside) * -1) 0;
		}
	}
</style>
