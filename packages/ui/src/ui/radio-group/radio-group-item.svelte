<script lang="ts" module>
	import { FOCUS_RING } from "#src/ui/focus-ring.js";

	const CIRCLE = [
		FOCUS_RING,
		"drop:group-has-[:focus-visible]/field-label:ring-0 drop:group-has-[:focus-visible]/field-label:not-data-checked:border-input drop:group-has-[:focus-visible]/field-label:data-checked:border-primary",
		// Red is an edge with no halo, as on a field, and it stays on a checked circle.
		"drop:aria-invalid:ring-3 drop:aria-invalid:aria-checked:border-primary drop:dark:aria-invalid:border-destructive/50",
		// The label next to a disabled circle doesn't fade.
		"drop:peer drop:data-checked:text-primary-foreground",
		"shadow-field after:-inset-2 any-pointer-coarse:after:-inset-3.5",
		"transition-[background-color,border-color] duration-[var(--duration-micro)] ease-[var(--ease-smooth-out)] focus-visible:transition-[background-color]",
	];

	/** shadcn draws its dot only while checked, so it can't leave. Ours is always there. It waits
	 * for the circle to fill on the way in only. */
	const DOT = [
		"*:hidden",
		"before:absolute before:top-1/2 before:left-1/2 before:size-2 before:-translate-x-1/2 before:-translate-y-1/2 before:bg-primary-foreground before:[clip-path:circle(3.25px)] before:forced-color-adjust-none",
		"before:scale-50 before:opacity-0 before:transition-[scale,opacity] before:duration-[var(--duration-micro)] before:ease-[var(--ease-smooth-out)] motion-reduce:before:scale-100",
		"data-checked:before:scale-100 data-checked:before:opacity-100 data-checked:before:delay-[var(--duration-micro)] data-checked:before:duration-[var(--duration-quick)]",
	];
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { RadioGroupItem as RawItem } from "#src/shadcn/radio-group/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawItem> = $props();
</script>

<RawItem bind:ref class={[CIRCLE, DOT, className]} {...restProps} />
