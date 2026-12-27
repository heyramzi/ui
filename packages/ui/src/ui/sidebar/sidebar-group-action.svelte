<script lang="ts" module>
	/** The wider hit area stays until `lg`, where the kit's sidebar stops being a drawer. */
	const LOOK =
		"drop:focus-visible:ring-2 drop:md:after:hidden focus-visible:shadow-(--ring-focus) lg:after:hidden";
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

<RawSidebarGroupAction bind:ref class={[LOOK, className]} {...restProps} />
