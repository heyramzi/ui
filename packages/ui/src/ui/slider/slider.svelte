<script lang="ts">
	import { Slider as SliderPrimitive } from "bits-ui";
	import { cn, type WithoutChildrenOrChild } from "#src/lib/utils.js";

	let {
		ref = $bindable(null),
		value = $bindable(),
		valueText,
		thumbLabel,
		class: className,
		...restProps
	}: WithoutChildrenOrChild<SliderPrimitive.RootProps> & {
		/** Announced in place of the raw value, for a slider running on stop indices. */
		valueText?: string;
		/** Names the thumb, which is the element carrying `role="slider"`. */
		thumbLabel?: string;
	} = $props();
</script>

<!-- WHY bits-ui and not shadcn's own: shadcn gives its thumb no name, no value text and no class,
     and the thumb is what a screen reader reads. -->
<!-- WHY currentColor: the track fill and the thumb ring are one accent, so a surface
     that needs a different one sets `text-*` on the root once. -->
<!-- WHY `before:`: the line's hit area is 32px tall, and 44px under a thumb. It paints below the
     slider's own thumb, so that one still answers hover. -->
<SliderPrimitive.Root
	bind:ref
	bind:value={value as never}
	data-slot="slider"
	class={cn(
		"text-primary relative flex w-full touch-none items-center py-2 select-none data-disabled:pointer-events-none data-disabled:opacity-50",
		"before:absolute before:inset-x-0 before:top-1/2 before:h-8 before:-translate-y-1/2 any-pointer-coarse:before:h-11",
		className,
	)}
	{...restProps}
>
	{#snippet children({ thumbItems })}
		<!-- A foreground wash, as on Progress: `bg-muted` vanished on a dark card. High contrast mode
		     drops both fills, so they take its own colours there. -->
		<span
			data-slot="slider-track"
			class="bg-foreground/8 forced-colors:bg-[GrayText] relative h-1.5 w-full grow overflow-hidden rounded-full"
		>
			<SliderPrimitive.Range
				data-slot="slider-range"
				class="absolute h-full rounded-full bg-current forced-colors:bg-[Highlight]"
			/>
		</span>
		{#each thumbItems as thumb (thumb.index)}
			<SliderPrimitive.Thumb
				index={thumb.index}
				data-slot="slider-thumb"
				aria-label={thumbLabel}
				aria-valuetext={valueText}
				class="bg-card block size-5 cursor-grab rounded-full border-2 border-current shadow-[var(--elev-btn)] transition-transform duration-[var(--duration-quick)] ease-[var(--ease-smooth-out)] outline-none focus-visible:outline-hidden hover:scale-110 focus-visible:shadow-(--ring-focus) active:cursor-grabbing data-active:scale-110 data-active:shadow-[var(--elev-raised)] pointer-coarse:size-6 after:absolute after:top-1/2 after:left-1/2 after:size-8 after:-translate-x-1/2 after:-translate-y-1/2 any-pointer-coarse:after:size-11"
			/>
		{/each}
	{/snippet}
</SliderPrimitive.Root>
