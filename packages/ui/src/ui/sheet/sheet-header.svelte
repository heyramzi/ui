<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { SheetHeader as RawHeader } from "#src/shadcn/sheet/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawHeader> = $props();
</script>

<!-- The title stops short of the close button, so a long one wraps instead of running under it. -->
<RawHeader bind:ref class={["gap-1 in-data-close:pe-12", className]} {...restProps} />
