<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { InputOTP as RawInputOTP } from "#src/shadcn/input-otp/index.js";

	let {
		ref = $bindable(null),
		inputRef = $bindable(null),
		value = $bindable(""),
		class: className,
		onclick,
		...restProps
	}: ComponentProps<typeof RawInputOTP> = $props();

	/** A click picks the box under it. The browser's own click always lands on the last digit,
	 * because the real field's text is squeezed to its left edge. */
	const pickBox: typeof onclick = (event) => {
		onclick?.(event);
		const field = event.currentTarget;
		const { top, bottom } = field.getBoundingClientRect();
		// A click on the label comes here too, with the label's own place.
		if (event.detail !== 1 || event.clientY < top || event.clientY > bottom) return;
		const away = Array.from(ref?.querySelectorAll("[data-pin-input-cell]") ?? [], (cell) => {
			const { left, width } = cell.getBoundingClientRect();
			return Math.abs(left + width / 2 - event.clientX);
		});
		const box = away.indexOf(Math.min(...away));
		if (box >= 0 && box < field.value.length) field.setSelectionRange(box, box + 1);
	};
</script>

<!-- `aria-invalid` here turns every cell red. -->
<RawInputOTP
	bind:ref
	bind:inputRef
	bind:value
	class={["group/input-otp gap-2 [&_input]:disabled:cursor-not-allowed", className]}
	onclick={pickBox}
	{...restProps}
/>
