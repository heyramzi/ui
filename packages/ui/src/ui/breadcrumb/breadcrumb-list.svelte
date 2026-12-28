<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { BreadcrumbList as Raw } from "#src/shadcn/breadcrumb/index.js";

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: ComponentProps<typeof Raw> = $props();
</script>

<!-- A trail that wraps under a thumb sets its lines 44px apart, or one link's hit area covers the next. -->
<Raw bind:ref class={["any-pointer-coarse:gap-y-6", className]} {...restProps}>
	{@render children?.()}
</Raw>
