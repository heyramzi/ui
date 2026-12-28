<script lang="ts" module>
	const HEIGHT = { sm: "h-1", default: "h-1.5", lg: "h-2" };

	// `:where`, so a class an app sets on the fill still wins.
	const FILL = "before:bg-(--fill) [&>:where([data-slot=progress-indicator])]:bg-(--fill)";

	// High contrast mode paints every fill the page's colour, so the bar vanished. It keeps
	// system colours, and an outlined track tells the empty part from the fill in any theme.
	const HIGH_CONTRAST =
		"forced-colors:outline forced-colors:before:bg-[Highlight]! forced-colors:*:data-[slot=progress-indicator]:bg-[Highlight]!";
</script>

<script lang="ts">
	import "#src/ui/progress/progress.css";
	import type { ComponentProps } from "svelte";
	import type { Tone } from "#src/lib/tone.js";
	import { Progress as RawProgress } from "#src/shadcn/progress/index.js";
	import { progressToneClass } from "#src/ui/progress/tone.js";

	let {
		ref = $bindable(null),
		class: className,
		max = 100,
		value,
		tone,
		size = "default",
		...restProps
	}: ComponentProps<typeof RawProgress> & {
		/** How much is done. `null` is work with no known end: the bar sweeps. */
		value?: number | null;
		/** The fill's colour on the severity scale. Left out, the primary colour. */
		tone?: Tone;
		/** The bar's height: `sm` is 4px, `default` is 6px, `lg` is 8px. */
		size?: keyof typeof HEIGHT;
	} = $props();

	const top = $derived(max && max > 0 ? max : 1);

	// WHY clamped: a value past max drew a positive translateX and the fill left its track.
	const done = $derived.by(() => {
		if (value === null || value === undefined) return value;
		return Number.isFinite(value) ? Math.min(top, Math.max(0, value)) : 0;
	});
</script>

<!-- A foreground wash, because `bg-muted` (L 0.94) vanished on the 0.945 canvas. -->
<RawProgress
	bind:ref
	value={done}
	max={top}
	class={[
		"t-progress bg-foreground/8",
		FILL,
		HIGH_CONTRAST,
		progressToneClass(tone),
		HEIGHT[size],
		className,
	]}
	{...restProps}
/>
