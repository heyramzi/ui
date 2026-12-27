<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { DropdownMenuSeparator as RawDropdownMenuSeparator } from "#src/shadcn/dropdown-menu/index.js";
	import { menuSeparatorClass } from "#src/ui/menu-classes.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawDropdownMenuSeparator> = $props();
</script>

<RawDropdownMenuSeparator bind:ref class={[menuSeparatorClass, className]} {...restProps} />
