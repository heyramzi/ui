<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { BreadcrumbLink as Raw } from "#src/shadcn/breadcrumb/index.js";
	import { FOCUS_RING } from "#src/ui/focus-ring.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof Raw> = $props();
</script>

<!-- The hit area grows past the words, 24px and 44px under a thumb, so the trail keeps its height. -->
<Raw
	bind:ref
	class={[
		FOCUS_RING,
		"relative rounded-sm after:absolute after:-inset-x-1 after:top-1/2 after:h-6 after:-translate-y-1/2 any-pointer-coarse:after:h-11",
		className,
	]}
	{...restProps}
/>
