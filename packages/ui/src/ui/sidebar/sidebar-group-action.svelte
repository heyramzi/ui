<script lang="ts" module>
	import { CONTRAST } from "#src/ui/sidebar/sidebar-contrast.js";

	/** The wider hit area stays until `lg`, where the kit's sidebar stops being a drawer. */
	const LOOK =
		"drop:focus-visible:ring-2 drop:md:after:hidden focus-visible:shadow-(--ring-focus) lg:after:hidden any-pointer-coarse:after:-inset-3 any-pointer-coarse:after:block";

	/** Our group has 4px above its label where shadcn has 8px, so the action moves up with it. */
	const PLACE = "top-2.5";
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { SidebarGroupAction as RawSidebarGroupAction } from "#src/shadcn/sidebar/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawSidebarGroupAction> = $props();
</script>

<RawSidebarGroupAction bind:ref class={[LOOK, PLACE, CONTRAST, className]} {...restProps} />
