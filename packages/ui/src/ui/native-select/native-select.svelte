<script lang="ts" module>
	export type NativeSelectSize = "default" | "sm";

	/** A finger gets 40px, as on a small Button. */
	const SM =
		"[&>:where(select)[data-size=sm]]:h-7 [&>:where(select)[data-size=sm]]:text-(length:--text-control) any-pointer-coarse:[&>:where(select)[data-size=sm]]:h-10 any-pointer-coarse:[&>:where(select)[data-size=sm]]:text-base";

	/** An empty value is the prompt, so it's quiet until something is picked, as in Select. */
	const TEXT =
		"[&>:where(select)]:text-ellipsis [&>:where(select):has(option[value='']:checked)]:text-muted-foreground";
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { NativeSelect as RawNativeSelect } from "#src/shadcn/native-select/index.js";
	import { FIELD_WITHIN } from "#src/ui/field-states.js";

	let {
		ref = $bindable(null),
		value = $bindable(),
		class: className,
		size = "default",
		...restProps
	}: Omit<ComponentProps<typeof RawNativeSelect>, "size"> & {
		/** `sm` is 28px, for a toolbar or a dense row; `default` is 32px. */
		size?: NativeSelectSize;
	} = $props();
</script>

<!-- `class` lands on the box around the select, where shadcn puts it. -->
<RawNativeSelect
	bind:ref
	bind:value
	{size}
	class={[
		// 16px under a finger, so iOS doesn't zoom in.
		"[&>:where(select)]:h-(--control-height) [&>:where(select)]:text-base md:[&>:where(select)]:text-sm any-pointer-coarse:[&>:where(select)]:text-base [&>svg]:right-2.25 [&>svg]:size-3.5",
		FIELD_WITHIN,
		TEXT,
		size === "sm" && SM,
		className,
	]}
	{...restProps}
/>
