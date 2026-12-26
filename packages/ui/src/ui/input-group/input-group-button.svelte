<script lang="ts" module>
	import type { InputGroupButtonSize } from "#src/shadcn/input-group/input-group-button.svelte";

	export type { InputGroupButtonSize };

	/** The inner corner: the field's less the 4px around the button. */
	const SIZES: Record<NonNullable<InputGroupButtonSize>, string> = {
		xs: "h-6 gap-1 rounded-sm px-1.5 [&>svg:not([class*='size-'])]:size-3.5 any-pointer-coarse:h-9 any-pointer-coarse:px-2.5",
		sm: "",
		"icon-xs": "size-6 rounded-sm any-pointer-coarse:size-9",
		"icon-sm": "",
	};
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { Button } from "#src/ui/button/index.js";

	let {
		ref = $bindable(null),
		class: className,
		type = "button",
		variant = "ghost",
		size = "xs",
		...restProps
	}: Omit<ComponentProps<typeof Button>, "href" | "size"> & {
		/** `xs` is 24px, inside a one-line field; `sm` is 32px, under a textarea. */
		size?: InputGroupButtonSize;
	} = $props();
</script>

<!-- Not shadcn's own: that one draws shadcn's button, without our look, `loading` or `icon`. -->
<Button
	bind:ref
	{type}
	{variant}
	data-size={size}
	icon={size.startsWith("icon")}
	class={["shadow-none", SIZES[size], className]}
	{...restProps}
/>
