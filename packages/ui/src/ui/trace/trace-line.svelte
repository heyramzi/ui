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
		// Faded, the words of a waiting step fell under AA contrast. Only its icon fades.
		"drop:data-[status=pending]:opacity-60 data-[status=pending]:*:data-[slot=trace-icon]:opacity-60",
		// A cut title holds what's inside it. A `sr-only` word at its end made a phone page scroll sideways.
		"*:data-[slot=trace-title]:relative",
		className,
	]}
	{...restProps}
/>
