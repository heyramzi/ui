<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { PaginationPrevious as Raw } from "#src/shadcn/pagination/index.js";
	import { buttonChanges } from "#src/ui/button/button-variants.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof Raw> = $props();
</script>

<!-- On a phone shadcn hides the word, so what's left is a square like the pages. -->
<Raw
	bind:ref
	class={[
		buttonChanges({ variant: "ghost" }),
		"max-w-full max-sm:size-8 max-sm:px-0! max-sm:any-pointer-coarse:size-11",
		className,
	]}
	{...restProps}
/>
