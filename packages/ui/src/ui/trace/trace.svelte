<script lang="ts" module>
	/** The kit's focus ring, on a row that is a button or a link. */
	const RING =
		"drop:*:has-[>[data-slot=trace-line]]:focus-visible:ring-3 drop:*:has-[>[data-slot=trace-line]]:focus-visible:ring-ring/50 *:has-[>[data-slot=trace-line]]:focus-visible:shadow-(--ring-focus)";
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Trace as RawTrace } from "#src/shadcn/trace/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawTrace> = $props();
</script>

<RawTrace bind:ref class={[RING, className]} {...restProps} />
