<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { TraceLine as RawLine } from "#src/shadcn/trace/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawLine> = $props();
</script>

<RawLine
	bind:ref
	class={[
		"data-[status=error]:text-destructive-ink data-[status=error]:in-[a:hover,button:hover]:text-destructive-ink",
		className,
	]}
	{...restProps}
/>
