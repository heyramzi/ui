<script lang="ts" module>
	/** The thumb takes no class of its own, so its bar colours it: a field's edge, 3:1 on the page. */
	export const THUMB = "*:data-[slot=scroll-area-thumb]:bg-input";
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { ScrollAreaScrollbar as RawScrollbar } from "#src/shadcn/scroll-area/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawScrollbar> = $props();
</script>

<RawScrollbar bind:ref class={[THUMB, className]} {...restProps} />
