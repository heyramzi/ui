<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { EmptyMedia as Raw } from "#src/shadcn/empty/index.js";

	let {
		ref = $bindable(null),
		class: className,
		variant = "default",
		...restProps
	}: ComponentProps<typeof Raw> = $props();
</script>

<Raw
	bind:ref
	{variant}
	class={[variant === "icon" && "size-8 [&_svg:not([class*='size-'])]:size-4", className]}
	{...restProps}
/>
