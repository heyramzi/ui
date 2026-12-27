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

<Raw bind:ref class={[buttonChanges({ variant: "ghost" }), className]} {...restProps} />
