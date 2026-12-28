<script lang="ts" module>
	/** A long name stops short of the badge at the row's end, where it ran under it. */
	const BADGE = "group-has-data-[sidebar=menu-badge]/menu-item:pr-8";

	const LOOK =
		"drop:focus-visible:ring-2 focus-visible:shadow-(--ring-focus) active:bg-sidebar-foreground/8 transition-[width,height,padding,background-color,color] duration-[var(--duration-fast)] ease-[var(--ease-smooth-out)]";

	// WHY: 32px is a cursor row. In the mobile drawer these are the
	// app's primary navigation targets and need a thumb-sized box.
	const TOUCH = { default: "any-pointer-coarse:h-11", sm: "any-pointer-coarse:h-10", lg: "" };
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
</script>

{#snippet Button(props: Record<string, unknown>)}
	<RawMenuButton
		bind:ref
		{variant}
		{size}
		class={[
			LOOK,
			BADGE,
			TOUCH[size],
			variant === "default" && "hover:bg-sidebar-foreground/4",
			className,
		]}
		{...mergeProps(restProps, props)}
	/>
{/snippet}

<!-- The tooltip goes round the button here, since the one inside shadcn's button is its raw one. -->
{#if !tooltipContent}
	{@render Button({})}
{:else}
	<Tooltip.Root>
		<Tooltip.Trigger>
			{#snippet child({ props })}
				{@render Button(props)}
			{/snippet}
		</Tooltip.Trigger>
		<Tooltip.Content
			side="right"
			align="center"
			hidden={sidebar.state !== "collapsed" || sidebar.isMobile}
			{...tooltipContentProps}
		>
			{#if typeof tooltipContent === "string"}
				{tooltipContent}
			{:else}
				{@render tooltipContent()}
			{/if}
		</Tooltip.Content>
	</Tooltip.Root>
{/if}
