<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { DropdownMenuLabel as RawDropdownMenuLabel } from "#src/shadcn/dropdown-menu/index.js";
	import { menuLabelClass } from "#src/ui/menu-classes.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawDropdownMenuLabel> = $props();
</script>

<RawDropdownMenuLabel bind:ref class={[menuLabelClass, className]} {...restProps} />
