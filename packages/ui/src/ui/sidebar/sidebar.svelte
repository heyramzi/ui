<script lang="ts" module>
	/** The drawer's close button shows on focus only. Hidden outright, it left a finger using a
	    screen reader no way out: the backdrop takes no focus, and a phone has no Escape. */
	const CLOSE = "[&>button]:not-focus-visible:sr-only";
</script>

<script lang="ts">
	import * as Sheet from "#src/ui/sheet/index.js";
	import { cn, type WithElementRef } from "#src/lib/utils.js";
	import type { HTMLAttributes } from "svelte/elements";
	import { SIDEBAR_WIDTH_MOBILE } from "#src/shadcn/sidebar/constants.js";
	import { useSidebar } from "#src/ui/sidebar/sidebar-state.svelte.js";
	import { getSidebarId } from "#src/ui/sidebar/sidebar-id.js";

	let {
		ref = $bindable(null),
		side = "left",
		variant = "sidebar",
		collapsible = "offcanvas",
		class: className,
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLDivElement>> & {
		side?: "left" | "right";
		variant?: "sidebar" | "floating" | "inset";
		collapsible?: "offcanvas" | "icon" | "none";
	} = $props();

	const sidebar = useSidebar();
	const id = getSidebarId();
</script>

<!-- Built here, not on shadcn's: its class reaches one box of the four, and we change all of them.
     It stands beside the page from `lg` up, on the kit's motion, and the phone's drawer is our Sheet. -->
{#if collapsible === "none"}
	<!-- `peer` and the variant tell Sidebar.Inset what it stands beside, as they do below. -->
	<div
		{id}
		class={cn(
			"bg-sidebar text-sidebar-foreground peer flex h-full w-(--sidebar-width) shrink-0 flex-col",
			variant !== "sidebar" && "p-2",
			className,
		)}
		data-slot="sidebar"
		data-state="expanded"
		data-variant={variant}
		data-side={side}
		bind:this={ref}
		{...restProps}
	>
		{@render children?.()}
	</div>
{:else if sidebar.isMobile}
	<Sheet.Root bind:open={() => sidebar.openMobile, (v) => sidebar.setOpenMobile(v)} {...restProps}>
		<Sheet.Content
			bind:ref
			{id}
			data-sidebar="sidebar"
			data-slot="sidebar"
			data-mobile="true"
			class={cn("bg-sidebar text-sidebar-foreground w-(--sidebar-width) p-0", CLOSE, className)}
			style="--sidebar-width: {SIDEBAR_WIDTH_MOBILE};"
			{side}
		>
			<Sheet.Header class="sr-only">
				<Sheet.Title>Sidebar</Sheet.Title>
				<Sheet.Description>Displays the mobile sidebar.</Sheet.Description>
			</Sheet.Header>
			<!-- WHY: the drawer runs edge to edge under the notch and the home
			     indicator, so it pads itself rather than relying on the shell. -->
			<div
				class="flex h-full w-full flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] ps-[env(safe-area-inset-left)]"
			>
				{@render children?.()}
			</div>
		</Sheet.Content>
	</Sheet.Root>
{:else}
	<div
		bind:this={ref}
		{id}
		class="text-sidebar-foreground group peer hidden lg:block"
		data-state={sidebar.state}
		data-collapsible={sidebar.state === "collapsed" ? collapsible : ""}
		data-variant={variant}
		data-side={side}
		data-slot="sidebar"
	>
		<!-- This is what handles the sidebar gap on desktop -->
		<div
			data-slot="sidebar-gap"
			class={cn(
				"transition-[width] duration-[var(--duration-fast)] ease-[var(--ease-smooth-out)] relative w-(--sidebar-width) bg-transparent",
				"group-data-[collapsible=offcanvas]:w-0",
				"group-data-[side=right]:rotate-180",
				variant === "floating" || variant === "inset"
					? "group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4)))]"
					: "group-data-[collapsible=icon]:w-(--sidebar-width-icon)",
			)}
		></div>
		<div
			data-slot="sidebar-container"
			class={cn(
				"fixed inset-y-0 z-10 hidden h-svh w-(--sidebar-width) transition-[left,right,width] duration-[var(--duration-fast)] ease-[var(--ease-smooth-out)] lg:flex",
				side === "left"
					? "start-0 group-data-[collapsible=offcanvas]:start-[calc(var(--sidebar-width)*-1)]"
					: "end-0 group-data-[collapsible=offcanvas]:end-[calc(var(--sidebar-width)*-1)]",
				// Adjust the padding for floating and inset variants.
				variant === "floating" || variant === "inset"
					? "p-2 group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4))+2px)]"
					: "group-data-[collapsible=icon]:w-(--sidebar-width-icon) group-data-[side=left]:border-e group-data-[side=right]:border-s",
				className,
			)}
			{...restProps}
		>
			<!-- Slid out it goes invisible too, or Tab walked every row nobody could see. Sidebar.Rail
			     says `visible` for itself, since it opens the panel again. -->
			<div
				data-sidebar="sidebar"
				data-slot="sidebar-inner"
				class="group-data-[collapsible=offcanvas]:invisible transition-[visibility] duration-[var(--duration-fast)] bg-sidebar group-data-[variant=floating]:rounded-xl group-data-[variant=floating]:shadow-card flex size-full flex-col"
			>
				{@render children?.()}
			</div>
		</div>
	</div>
{/if}
