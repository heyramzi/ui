<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { DialogHeader as RawHeader } from "#src/shadcn/dialog/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawHeader> = $props();
</script>

<!-- The content pads it. With a close button the title stops 32px short of it,
     so a long title wraps instead of running under the X. -->
<RawHeader bind:ref class={["gap-1.5 in-data-close:pe-8", className]} {...restProps} />
