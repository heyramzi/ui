<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { AlertDialogDescription as RawDescription } from "#src/shadcn/alert-dialog/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawDescription> = $props();
</script>

<!-- The text fills its lines, as a dialog's does. -->
<RawDescription
	bind:ref
	class={["drop:text-balance drop:md:text-pretty", className]}
	{...restProps}
/>
