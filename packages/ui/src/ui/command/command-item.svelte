<script lang="ts" module>
	/** shadcn's check, gone from a row that isn't ticked. See-through, it still took 16px and the
	 * row's `ml-auto`, which pulled the palette's right-hand column out of line. */
	const CHECK = "[&>svg:last-child]:hidden data-[checked=true]:[&>svg:last-child]:block";
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { CommandItem as RawCommandItem } from "#src/shadcn/command/index.js";
	import { commandRowClass } from "#src/ui/command/command-row.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawCommandItem> = $props();
</script>

<RawCommandItem bind:ref class={[commandRowClass, CHECK, className]} {...restProps} />
