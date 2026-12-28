<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { AttachmentDescription as Raw } from "#src/shadcn/attachment/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof Raw> = $props();
</script>

<!-- shadcn's red on a failed file was 3.35:1. -->
<Raw
	bind:ref
	class={[
		"drop:group-data-[state=error]/attachment:text-destructive/80 group-data-[state=error]/attachment:text-destructive-ink",
		className,
	]}
	{...restProps}
/>
