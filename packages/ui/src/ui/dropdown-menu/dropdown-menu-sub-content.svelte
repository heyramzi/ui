<script lang="ts" module>
	/** On a phone there's little room beside a menu, so a long row wraps where it was cut off. */
	const FIT = "max-w-[var(--bits-floating-available-width,100vw)]";
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { DropdownMenuSubContent as RawDropdownMenuSubContent } from "#src/shadcn/dropdown-menu/index.js";
	import { menuPanelClass } from "#src/ui/menu-classes.js";

	// Named, or the packed types can't spell out the raw part's props.
	interface Props extends ComponentProps<typeof RawDropdownMenuSubContent> {}

	let {
		ref = $bindable(null),
		class: className,
		collisionPadding = 8,
		alignOffset = 0,
		...restProps
	}: Props = $props();
</script>

<RawDropdownMenuSubContent
	bind:ref
	class={[menuPanelClass, FIT, className]}
	{collisionPadding}
	{alignOffset}
	{...restProps}
/>
