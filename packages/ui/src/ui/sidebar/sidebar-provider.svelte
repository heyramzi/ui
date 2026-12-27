<script lang="ts" module>
	/** Our apps' servers read this name, where shadcn writes `sidebar_state`. */
	const COOKIE = "sidebar:state";

	/** Cmd+B in a field means bold, so the shortcut leaves typing alone. */
	const isTyping = (target: EventTarget | null) =>
		target instanceof HTMLElement &&
		target.closest('input, textarea, [contenteditable]:not([contenteditable="false"])') !== null;
</script>

<script lang="ts">
	import * as Tooltip from "#src/shadcn/tooltip/index.js";
	import { cn, type WithElementRef } from "#src/lib/utils.js";
	import type { HTMLAttributes } from "svelte/elements";
	import {
		SIDEBAR_COOKIE_MAX_AGE,
		SIDEBAR_WIDTH,
		SIDEBAR_WIDTH_ICON,
	} from "#src/shadcn/sidebar/constants.js";
	import { setSidebar } from "#src/shadcn/sidebar/context.svelte.js";
	import { setSidebarId } from "#src/ui/sidebar/sidebar-id.js";

	let {
		ref = $bindable(null),
		open = $bindable(true),
		onOpenChange = () => {},
		persist = true,
		class: className,
		style,
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLDivElement>> & {
		open?: boolean;
		onOpenChange?: (open: boolean) => void;
		/**
		 * False for a sidebar that isn't the app's shell, such as a docs demo: it then
		 * writes no state cookie and takes no Cmd+B, so it can't fold the real one.
		 */
		persist?: boolean;
	} = $props();

	let openState = $state(open);

	$effect(() => {
		openState = open;
	});

	const uid = $props.id();
	setSidebarId(`sidebar-${uid}`);

	const sidebar = setSidebar({
		open: () => openState,
		setOpen: (value: boolean) => {
			openState = value;
			open = value;
			onOpenChange(value);

			// This sets the cookie to keep the sidebar state.
			if (persist)
				document.cookie = `${COOKIE}=${value}; path=/; max-age=${SIDEBAR_COOKIE_MAX_AGE}`;
		},
	});
</script>

<!-- Built here, not on shadcn's: its provider always writes its own cookie and always takes Cmd+B. -->
<svelte:window
	onkeydown={(e) => {
		if (persist && !isTyping(e.target)) sidebar.handleShortcutKeydown(e);
	}}
/>

<Tooltip.Provider delayDuration={0}>
	<!-- An h-svh frame that never scrolls: the app puts its page in a
	     `min-h-0 flex-1 overflow-y-auto` column inside Sidebar.Inset, or nothing scrolls. -->
	<div
		data-slot="sidebar-wrapper"
		style="--sidebar-width: {SIDEBAR_WIDTH}; --sidebar-width-icon: {SIDEBAR_WIDTH_ICON}; {style}"
		class={cn(
			"group/sidebar-wrapper has-data-[variant=inset]:bg-sidebar flex h-svh w-full overflow-hidden",
			className,
		)}
		bind:this={ref}
		{...restProps}
	>
		{@render children?.()}
	</div>
</Tooltip.Provider>
