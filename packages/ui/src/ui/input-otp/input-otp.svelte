<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { InputOTP as RawInputOTP } from "#src/shadcn/input-otp/index.js";
	import "#src/animations/input-shake.css";

	let {
		ref = $bindable(null),
		inputRef = $bindable(null),
		value = $bindable(""),
		class: className,
		maxlength = 6,
		readonly,
		disabled,
		success,
		children: cells,
		onclick,
		onValueChange,
		...restProps
	}: ComponentProps<typeof RawInputOTP> & {
		/** The code is right. Every box turns green, and a screen reader says this text. */
		success?: string;
	} = $props();

	/** A disabled field doesn't fade here, and the focused box's ring is green too. */
	const GREEN =
		"has-disabled:opacity-100 [--color-ring:var(--color-success)] [--ring-focus:0_0_0_1px_var(--color-success),0_0_0_3px_color-mix(in_oklab,var(--color-success)_16%,transparent)]";

	const isWrong = () => Boolean(ref?.querySelector('[aria-invalid="true"]'));

	function shake() {
		ref?.classList.remove("is-shaking");
		// Reading the width makes the browser see the class go, so the shake starts again.
		void ref?.offsetWidth;
		ref?.classList.add("is-shaking");
	}

	/** A wrong code shakes the row. The error can sit on the field or on the cells, and `SimpleField`
	 * writes it on the page itself, so this watches the page and not a prop. */
	$effect(() => {
		if (!ref) return;
		let wasWrong = isWrong();
		const watcher = new MutationObserver((changes) => {
			const wrong = isWrong();
			if (wrong && (!wasWrong || changes.some(({ type }) => type === "attributes"))) shake();
			wasWrong = wrong;
		});
		watcher.observe(ref, { subtree: true, childList: true, attributeFilter: ["aria-invalid"] });
		return () => watcher.disconnect();
	});

	/** An app that leaves the first error up still empties the boxes on a second wrong code. A person
	 * who empties them goes through `onValueChange`, and nothing shakes. */
	let typed = "";
	$effect(() => {
		const emptied = value === "" && typed.length === maxlength;
		typed = value;
		if (emptied && isWrong()) shake();
	});

	/** An app locks the boxes while it checks the code, and the browser drops the focus of a locked
	 * field. The person who typed a wrong code gets it back, unless they moved somewhere else. */
	let lockedInHand = false;
	$effect.pre(() => {
		if (disabled) lockedInHand ||= inputRef !== null && document.activeElement === inputRef;
	});
	$effect(() => {
		if (disabled || !lockedInHand) return;
		lockedInHand = false;
		const { activeElement } = document;
		if (!activeElement || activeElement === document.body) inputRef?.focus();
	});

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

<!-- `aria-invalid` here turns every cell red. The status is always there, because a screen reader only
     says what changes inside one it already knows. -->
<RawInputOTP
	bind:ref
	bind:inputRef
	bind:value
	{maxlength}
	readonly={readonly || Boolean(success)}
	{disabled}
	data-success={success ? "" : undefined}
	class={[
		"group/input-otp t-input gap-2 [&_input]:disabled:cursor-not-allowed",
		success && GREEN,
		className,
	]}
	onclick={pickBox}
	onValueChange={(next) => {
		typed = next;
		onValueChange?.(next);
	}}
	{...restProps}
>
	{#snippet children(state)}
		{@render cells?.(state)}
		<span role="status" class="sr-only">{success}</span>
	{/snippet}
</RawInputOTP>
