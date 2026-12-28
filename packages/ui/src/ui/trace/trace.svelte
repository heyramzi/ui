<script lang="ts" module>
	/** The kit's focus ring and a finger's 44px, on a row that is a button or a link. shadcn turned
	 * the outline off, and high contrast mode draws no other ring. */
	const PRESSABLE =
		"[&>:is(a,button):has(>[data-slot=trace-line])]:any-pointer-coarse:min-h-11 [&>:is(a,button):has(>[data-slot=trace-line])]:items-center drop:*:has-[>[data-slot=trace-line]]:outline-none drop:*:has-[>[data-slot=trace-line]]:focus-visible:ring-3 drop:*:has-[>[data-slot=trace-line]]:focus-visible:ring-ring/50 *:has-[>[data-slot=trace-line]]:focus-visible:shadow-(--ring-focus)";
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

<RawTrace bind:ref class={[PRESSABLE, className]} {...restProps} />
