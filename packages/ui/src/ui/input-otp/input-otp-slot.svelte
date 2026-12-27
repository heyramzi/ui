<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { InputOTPSlot as RawSlot } from "#src/shadcn/input-otp/index.js";
	import { FIELD_CELL } from "#src/ui/field-states.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawSlot> = $props();

	// shadcn joins the cells into one bar: an edge on 3 sides and a corner at each end.
	const APART =
		"drop:border-y drop:border-r drop:first:border-l drop:first:rounded-l-md drop:last:rounded-r-md rounded-lg border";
</script>

<!-- The cursor follows the size of the text, and a size the caller sets wins on a phone too. -->
<RawSlot
	bind:ref
	class={[
		APART,
		FIELD_CELL,
		"size-(--control-height) min-w-0 font-medium tabular-nums any-pointer-coarse:[:where(&)]:text-base drop:text-sm [:where(&)]:text-sm [&_.animate-caret-blink]:h-[1.25em]",
		className,
	]}
	{...restProps}
/>
