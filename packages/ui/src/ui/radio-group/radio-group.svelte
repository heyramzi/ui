<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { RadioGroup as RawRadioGroup } from "#src/shadcn/radio-group/index.js";

	// Named, or the packed types can't spell out the raw part's props.
	interface Props extends ComponentProps<typeof RawRadioGroup> {}

	let {
		ref = $bindable(null),
		value = $bindable(""),
		class: className,
		...restProps
	}: Props = $props();
	/** Under a thumb the rows stand 44px apart, or one's tap area covers the next. Cards are tall
	 * enough already. A gap the caller sets wins. */
	const GAP =
		"drop:gap-3 [:where(&)]:gap-3 any-pointer-coarse:[:where(&:not(:has([data-slot=field-label]_[data-slot=field])))]:gap-7";
</script>

<RawRadioGroup bind:ref bind:value class={["drop:w-full", GAP, className]} {...restProps} />
