<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { InputGroupAddon as RawAddon } from "#src/shadcn/input-group/index.js";

	let {
		ref = $bindable(null),
		class: className,
		onclick,
		...restProps
	}: ComponentProps<typeof RawAddon> = $props();

	/** shadcn's only looks for an input, so a click under a textarea did nothing. */
	const focusField: typeof onclick = (event) => {
		onclick?.(event);
		if ((event.target as Element).closest("button, a, input, textarea, select")) return;
		event.currentTarget
			.closest("[data-slot=input-group]")
			?.querySelector<HTMLElement>("[data-slot=input-group-control]")
			?.focus();
	};
</script>

<!-- A unit is lighter than what's typed. It fades with its field, as an icon does. A button keeps
     its own state, since it may be the way out. Words start where a field's own do, and a button
     under a textarea keeps one gap to both edges of its corner. -->
<RawAddon
	bind:ref
	class={[
		"drop:[&>kbd]:rounded-[calc(var(--radius)_-_5px)] text-base font-normal md:text-sm",
		"not-has-[button]:group-has-[[data-slot=input-group-control]:disabled]/input-group:opacity-50",
		"data-[align=inline-end]:has-[>span]:pr-2.5 data-[align=inline-start]:has-[>span]:pl-2.5 data-[align=block-end]:has-[>button]:px-2",
		className,
	]}
	onclick={focusField}
	{...restProps}
/>
