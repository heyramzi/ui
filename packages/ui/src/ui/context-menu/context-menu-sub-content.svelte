<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { ContextMenuSubContent as RawContextMenuSubContent } from "#src/shadcn/context-menu/index.js";
	import { menuPanelClass } from "#src/ui/menu-classes.js";

	// Named, or the packed types can't spell out the raw part's props.
	interface Props extends ComponentProps<typeof RawContextMenuSubContent> {}

	let { ref = $bindable(null), class: className, alignOffset = 0, ...restProps }: Props = $props();
</script>

<RawContextMenuSubContent
	bind:ref
	class={[menuPanelClass, className]}
	{alignOffset}
	{...restProps}
/>
