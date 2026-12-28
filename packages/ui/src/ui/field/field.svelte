<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Field as Raw } from "#src/shadcn/field/index.js";
	import { isInLabel } from "#src/ui/field/in-label.js";

	let {
		ref = $bindable(null),
		class: className,
		orientation = "vertical",
		...restProps
	}: ComponentProps<typeof Raw> = $props();

	/** Chrome reads no label through a group, so a control in a choice card had no name. */
	const role = isInLabel() ? undefined : "group";
</script>

<!-- Stacked, the parts stand 8px apart, as in SimpleField, so the two mix in one form. -->
<Raw
	bind:ref
	{role}
	{orientation}
	class={[
		"data-[invalid=true]:text-destructive-ink",
		orientation === "vertical" && "gap-2",
		className,
	]}
	{...restProps}
/>
