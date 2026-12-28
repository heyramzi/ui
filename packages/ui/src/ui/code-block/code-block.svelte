<script lang="ts" module>
	/** Inset: an outer ring vanished inside any frame that clips, like the docs snippet. The code
	 * itself draws none. */
	const RING =
		"drop:has-[>[data-slot=code-block-content]:focus-visible]:ring-3 drop:has-[>[data-slot=code-block-content]:focus-visible]:ring-ring/50 has-[>[data-slot=code-block-content]:focus-visible]:shadow-(--ring-focus-inset) [&>[data-slot=code-block-content]:focus-visible]:shadow-none";

	/** The parts inside, from here, so each stays shadcn's. The extra attribute outranks their own
	 * class. The canvas is grey, so a button over the code takes the card's white. */
	const PARTS = [
		"[&[data-size]>[data-slot=code-block-actions]>button]:bg-card",
		"[&[data-size]_[data-slot=code-block-line][data-variant=removed]]:after:text-destructive-ink",
	];

	const DESTRUCTIVE =
		"text-destructive-ink [&[data-size]_[data-slot=code-block-header]]:text-destructive-ink [&[data-size]_[data-slot=code-block-title]]:text-destructive-ink";
</script>

<script lang="ts">
	import "#src/ui/code-block/code-block.css";
	import type { ComponentProps } from "svelte";
	import { CodeBlock as RawCodeBlock } from "#src/shadcn/code-block/index.js";

	let {
		ref = $bindable(null),
		class: className,
		variant = "default",
		...restProps
	}: ComponentProps<typeof RawCodeBlock> = $props();
</script>

<RawCodeBlock
	bind:ref
	{variant}
	class={[RING, PARTS, variant === "destructive" ? DESTRUCTIVE : "border-border", className]}
	{...restProps}
/>
