<script lang="ts" module>
	import { CONTRAST_ROW } from "#src/ui/sidebar/sidebar-contrast.js";

	/** A long name stops short of the badge at the row's end, where it ran under it. */
	const BADGE = "group-has-data-[sidebar=menu-badge]/menu-item:pr-10";

	const LOOK =
		"drop:focus-visible:ring-2 focus-visible:shadow-(--ring-focus) active:bg-sidebar-foreground/8 transition-[width,height,padding,background-color,color] duration-[var(--duration-fast)] ease-[var(--ease-smooth-out)]";

	// WHY: 32px is a cursor row. Under a finger these are the app's primary navigation targets and
	// need a thumb-sized box, folded to icons too.
	const TOUCH = {
		default: "any-pointer-coarse:h-11 any-pointer-coarse:group-data-[collapsible=icon]:h-11!",
		sm: "any-pointer-coarse:h-10 any-pointer-coarse:group-data-[collapsible=icon]:h-10!",
		lg: "",
	};
</script>

<script lang="ts">
	import { mergeProps } from "bits-ui";
	import type { ComponentProps } from "svelte";
	import { SidebarMenuButton as RawMenuButton } from "#src/shadcn/sidebar/index.js";
	import { useSidebar } from "#src/ui/sidebar/sidebar-state.svelte.js";
	import * as Tooltip from "#src/ui/tooltip/index.js";

	let {
		ref = $bindable(null),
		class: className,
		variant = "default",
		size = "default",
		tooltipContent,
		tooltipContentProps,
		...restProps
	}: ComponentProps<typeof RawMenuButton> = $props();

	const sidebar = useSidebar();
	// Off, not only hidden: an open one took the first Escape, so a drawer needed two.
	const unneeded = $derived(sidebar.state !== "collapsed" || sidebar.isMobile);
</script>

{#snippet Button(props: Record<string, unknown>)}
	<!-- The fill alone says which page is open, so a screen reader is told too. -->
	<RawMenuButton
		bind:ref
		{variant}
		{size}
		class={[
			LOOK,
			BADGE,
			TOUCH[size],
			CONTRAST_ROW,
			variant === "default" && "hover:bg-sidebar-foreground/4",
			className,
		]}
		{...restProps.isActive ? { "aria-current": "page" } : {}}
		{...mergeProps(restProps, props)}
	/>
{/snippet}

<!-- The tooltip goes round the button here, since the one inside shadcn's button is its raw one. -->
{#if !tooltipContent}
	{@render Button({})}
{:else}
	<Tooltip.Root disabled={unneeded}>
		<Tooltip.Trigger>
			{#snippet child({ props })}
				{@render Button(props)}
			{/snippet}
		</Tooltip.Trigger>
		<Tooltip.Content side="right" align="center" {...tooltipContentProps}>
			{#if typeof tooltipContent === "string"}
				{tooltipContent}
			{:else}
				{@render tooltipContent()}
			{/if}
		</Tooltip.Content>
	</Tooltip.Root>
{/if}
