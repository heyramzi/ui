<script lang="ts" module>
	/** A height the caller sets, plain or behind the upright variant, short of the whole row. */
	const SHORT = /(?:^|\s)(?:data-\[orientation=vertical\]:)?h-(?!full|auto)/;
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { cn } from "#src/lib/utils.js";
	import { Separator as RawSeparator } from "#src/shadcn/separator/index.js";

	let {
		ref = $bindable(null),
		class: className,
		orientation = "horizontal",
		...restProps
	}: ComponentProps<typeof RawSeparator> = $props();

	// A stretched line with a height of its own sits at the top of its row. Both are plain
	// utilities, so a caller's `self-start` still wins.
	const align = $derived(
		orientation === "vertical" && [
			"drop:data-vertical:self-stretch",
			SHORT.test(cn(className)) ? "self-center" : "self-stretch",
		],
	);
</script>

<RawSeparator bind:ref {orientation} class={[align, className]} {...restProps} />
