<script lang="ts" module>
	export type InputSize = "default" | "sm";
</script>

<script lang="ts">
	import type { Component } from "svelte";
	import type { HTMLInputAttributes } from "svelte/elements";
	import type { WithElementRef } from "#src/lib/utils.js";
	import { Input as RawInput } from "#src/shadcn/input/index.js";
	import { FIELD, FIELD_SM } from "#src/ui/field-states.js";

	type FieldProps = WithElementRef<HTMLInputAttributes>;

	// Raw's props are a union on `type`, too large for TypeScript once spread. The same props, flat.
	const Raw = RawInput as Component<FieldProps, object, "ref" | "value" | "files">;

	let {
		ref = $bindable(null),
		value = $bindable(),
		files = $bindable(),
		size = "default",
		class: className,
		...restProps
	}: Omit<FieldProps, "size"> & {
		/** `sm` is 28px, for a toolbar or a dense row; `default` is 32px. A number is HTML's own
		 * `size`, a width in characters. */
		size?: InputSize | number | null;
	} = $props();
</script>

<Raw
	bind:ref
	bind:value
	bind:files
	size={typeof size === "number" ? size : undefined}
	class={[
		"h-(--control-height) file:h-5.5 any-pointer-coarse:file:h-8.5",
		FIELD,
		size === "sm" && FIELD_SM,
		className,
	]}
	{...restProps}
/>
