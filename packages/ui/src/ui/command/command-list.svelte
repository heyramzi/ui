<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Command as CommandPrimitive } from "bits-ui";
	import { CommandList as RawList } from "#src/shadcn/command/index.js";

	/** The height follows the rows at `--duration-micro`. It's the grid's row that moves, because a
	 * row leaves the list's own padding and `max-h` alone, and it can't move before bits-ui has
	 * measured, so a list opens at once. */
	const HEIGHT =
		"grid grid-cols-[minmax(0,1fr)] grid-rows-[var(--bits-command-list-height)] items-start transition-[grid-template-rows] duration-[var(--duration-micro)] ease-[var(--ease-smooth-out)] motion-reduce:transition-none";

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: ComponentProps<typeof RawList> = $props();

	// bits-ui swaps the list for a new one on the first letter typed and on the last one erased. The
	// new one starts from the old height, or those two changes would jump.
	const VAR = "--bits-command-list-height";
	let last = "";
	$effect(() => {
		const list = ref;
		if (last) list?.style.setProperty(VAR, last);
		return () => {
			last = list?.style.getPropertyValue(VAR) ?? "";
		};
	});
</script>

<RawList
	bind:ref
	class={[HEIGHT, "drop:no-scrollbar scrollbar-thin max-h-[420px] px-1.5 py-1", className]}
	{...restProps}
>
	<!-- Bits points the input's required aria-controls at the viewport, so without one the combobox has none. -->
	<CommandPrimitive.Viewport>
		{@render children?.()}
	</CommandPrimitive.Viewport>
</RawList>
