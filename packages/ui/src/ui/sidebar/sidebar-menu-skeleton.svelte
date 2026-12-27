<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { cn } from "#src/lib/utils.js";
	import { SidebarMenuSkeleton as RawMenuSkeleton } from "#src/shadcn/sidebar/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawMenuSkeleton> = $props();

	/** shadcn's row draws its own raw Skeleton, so ours is said again here: src/ui/skeleton. */
	const BARS =
		"*:data-[slot=skeleton]:bg-foreground/6 *:data-[slot=skeleton]:motion-reduce:animate-none dark:*:data-[slot=skeleton]:bg-foreground/12 *:data-[sidebar=menu-skeleton-text]:rounded-sm";
</script>

<RawMenuSkeleton bind:ref class={cn(BARS, className)} {...restProps} />
