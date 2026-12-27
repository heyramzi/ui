<script lang="ts">
	import "#src/ui/calendar/calendar.css";
	import type { ComponentProps } from "svelte";
	import { slidePages } from "#src/animations/page-side-by-side.js";
	import { Calendar as Raw } from "#src/shadcn/calendar/index.js";
	import Day from "#src/ui/calendar/calendar-day.svelte";

	let {
		ref = $bindable(null),
		value = $bindable(),
		placeholder = $bindable(),
		class: className,
		day = ownDay,
		// Monday first and six rows always: a five-week month would otherwise resize
		// the popover as the reader pages through the year.
		weekStartsOn = 1,
		fixedWeeks = true,
		initialFocus = false,
		...restProps
	}: ComponentProps<typeof Raw> & {
		/** The arrows are always ghosts: calendar.css draws them. */
		buttonVariant?: never;
	} = $props();

	// WHY not Bits' own: in a popover it runs too early to land, and the previous arrow got the focus.
	$effect(() => {
		if (!initialFocus || !ref) return;
		const root = ref;
		const frame = requestAnimationFrame(() =>
			root
				.querySelector<HTMLElement>("[data-calendar-day][data-focused]")
				?.focus({ preventScroll: true }),
		);
		return () => cancelAnimationFrame(frame);
	});

	/** The first day of the month on screen, as yyyy-mm-dd. */
	const shown = () =>
		ref
			?.querySelector("[data-calendar-day]:not([data-outside-month])")
			?.getAttribute("data-value") ?? "";

	/** Slides the days in when a pointer or a picker turned the month. A key never does: a click it
	 * makes has no `detail`. */
	function slide(event: Event) {
		// Bits leaves the arrows on in a disabled calendar that has no limits.
		if (restProps.disabled) return event.stopPropagation();
		if (event instanceof MouseEvent && event.detail === 0) return;
		const before = shown();
		// WHY not `tick`: this runs on the way down, and a tick ends before the arrow's own handler starts.
		requestAnimationFrame(() => {
			const after = shown();
			if (!ref || before === after) return;
			slidePages(ref, ref.querySelectorAll("[data-calendar-grid-body]"), after > before ? 1 : -1);
		});
	}
</script>

{#snippet ownDay()}
	<Day />
{/snippet}

<!-- `value` is a union TypeScript loses once it's taken apart to be bindable, hence the cast. -->
<Raw
	bind:ref
	aria-disabled={restProps.disabled || undefined}
	bind:value={value as never}
	bind:placeholder
	{day}
	{weekStartsOn}
	{fixedWeeks}
	class={[
		// A finger gets 44px a day, or what a narrow phone has room for.
		"bg-card [--cell-radius:var(--radius-lg)] any-pointer-coarse:[--cell-size:min(2.75rem,calc((100vw-4.5rem)/7))]",
		className,
	]}
	onclickcapture={slide}
	onchangecapture={slide}
	{...restProps}
/>
