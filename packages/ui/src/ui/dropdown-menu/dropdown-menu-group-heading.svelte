<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { DropdownMenuGroupHeading as RawDropdownMenuGroupHeading } from "#src/shadcn/dropdown-menu/index.js";
	import { menuHeadingClass } from "#src/ui/menu-classes.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawDropdownMenuGroupHeading> = $props();
</script>

<RawDropdownMenuGroupHeading bind:ref class={[menuHeadingClass, className]} {...restProps} />
