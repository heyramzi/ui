<script lang="ts" module>
	/** Joined items share the group's corners, on the sides the reading direction gives them. */
	const JOINED = [
		"drop:group-data-horizontal/toggle-group:data-[spacing=0]:first:rounded-l-md drop:group-data-horizontal/toggle-group:data-[spacing=0]:last:rounded-r-md",
		"drop:group-data-horizontal/toggle-group:data-[spacing=0]:data-[variant=outline]:border-l-0 drop:group-data-horizontal/toggle-group:data-[spacing=0]:data-[variant=outline]:first:border-l",
		"group-data-horizontal/toggle-group:data-[spacing=0]:first:rounded-s-lg group-data-horizontal/toggle-group:data-[spacing=0]:last:rounded-e-lg",
		"group-data-horizontal/toggle-group:data-[spacing=0]:data-[variant=outline]:border-s-0 group-data-horizontal/toggle-group:data-[spacing=0]:data-[variant=outline]:first:border-s",
		"group-data-vertical/toggle-group:data-[spacing=0]:first:rounded-t-lg group-data-vertical/toggle-group:data-[spacing=0]:last:rounded-b-lg",
	];

	/** One padding for joined and spaced items, as plain classes a caller's `px-4` can beat. */
	const WIDTH =
		"drop:group-data-[spacing=0]/toggle-group:px-2 drop:group-data-[spacing=0]/toggle-group:has-data-[icon=inline-end]:pr-1.5 drop:group-data-[spacing=0]/toggle-group:has-data-[icon=inline-start]:pl-1.5 w-auto min-w-0 px-3";
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { ToggleGroupItem as RawItem } from "#src/shadcn/toggle-group/index.js";
	import { getToggleGroupCtx } from "#src/shadcn/toggle-group/toggle-group.svelte";
	import { toggleChanges } from "#src/ui/toggle/toggle-variants.js";

	let {
		ref = $bindable(null),
		value = $bindable(),
		class: className,
		size,
		variant,
		...restProps
	}: ComponentProps<typeof RawItem> = $props();

	const group = getToggleGroupCtx();
</script>

<RawItem
	bind:ref
	bind:value
	{variant}
	{size}
	class={[
		toggleChanges({ variant: group.variant || variant, size: group.size || size }),
		JOINED,
		WIDTH,
		className,
	]}
	{...restProps}
/>
