<script lang="ts" module>
	/** ContextMenu's own step away from the pointer, so letting go of the button picks no row. */
	const STEP = 2;
	/** Between the menu and the box it sits beside. */
	const GAP = 6;
	/** Between the menu and the window's edge, as every other popup keeps. */
	const EDGE = 8;
</script>

<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import type { ComponentProps, Snippet } from "svelte";
	import type { PointerMenuBox, PointerMenuPoint } from "#src/components/pointer-menu/types.js";
	import { ContextMenu, ContextMenuContent } from "#src/ui/context-menu/index.js";

	// =========================
	// TYPES
	// =========================
	// Named, or the packed types can't spell out the raw part's props.
	interface Props extends Omit<
		ComponentProps<typeof ContextMenuContent>,
		| "align"
		| "aria-label"
		| "child"
		| "children"
		| "collisionPadding"
		| "customAnchor"
		| "side"
		| "sideOffset"
	> {
		/** Where it opens, in window pixels. `null` closes it. */
		at: PointerMenuPoint | null;
		/** The box it opens beside, on the side with room. With no room it opens at `at`. */
		beside?: PointerMenuBox | null;
		/** The menu's name for a screen reader. */
		label: string;
		/**
		 * Called on a pick, a press outside and Escape. Set `at` to `null` here. When the rows read
		 * something you clear at the same time, put the menu in an `{#if}` so they don't change
		 * while it fades.
		 */
		onClose: () => void;
		children: Snippet;
	}

	// =========================
	// PROPS
	// =========================
	let {
		at,
		beside = null,
		label,
		onClose,
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: Props = $props();

	// =========================
	// DERIVED
	// =========================
	// Kept after a close, so the menu fades where it stood.
	let last: { point: PointerMenuPoint; box: PointerMenuBox | null } | null = null;
	const place = $derived.by(() => {
		if (at) last = { point: at, box: beside };
		return last;
	});

	// Measured when the menu is placed, since only then is its width known.
	const anchor = $derived.by(() => {
		if (!place) return null;
		const { point, box } = place;
		return {
			getBoundingClientRect: () =>
				box && hasRoom(box)
					? new DOMRect(box.x - (GAP - STEP), box.y, box.width + 2 * (GAP - STEP), box.height)
					: new DOMRect(point.x, point.y, 0, 0),
		};
	});

	// =========================
	// FUNCTIONS
	// =========================
	function hasRoom(box: PointerMenuBox) {
		const needed = (ref?.offsetWidth ?? 0) + GAP + EDGE;
		return box.x + box.width + needed <= window.innerWidth || box.x >= needed;
	}

	// bits-ui closes on a right-click only when the menu has a trigger. The browser's own menu would
	// open over this one, so it's stopped too.
	function onRightClick(event: MouseEvent) {
		if (!at) return;
		event.preventDefault();
		if (!(event.target instanceof Element && event.target.closest('[role="menu"]'))) onClose();
	}
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
<svelte:document oncontextmenucapture={onRightClick} />

<ContextMenu
	bind:open={
		() => at !== null,
		(open) => {
			if (!open) onClose();
		}
	}
>
	<ContextMenuContent
		bind:ref
		customAnchor={anchor}
		sideOffset={STEP}
		collisionPadding={EDGE}
		aria-label={label}
		class={["min-w-45", className]}
		{...restProps}
	>
		{@render children()}
	</ContextMenuContent>
</ContextMenu>
