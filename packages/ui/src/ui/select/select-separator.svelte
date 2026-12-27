<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { SelectSeparator as RawSeparator } from "#src/shadcn/select/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawSeparator> = $props();
</script>

<!-- shadcn's full width plus its negative margins stopped the line 8px short on the right. -->
<RawSeparator bind:ref class={["data-horizontal:w-auto", className]} {...restProps} />
