<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import { mergeProps } from "bits-ui";
	import type { Snippet } from "svelte";
	import type { HTMLButtonAttributes } from "svelte/elements";
	import BarTooltip from "#src/canvas/ui/BarTooltip.svelte";
	import "#src/canvas/ui/canvas-ui.css";
	import { shortcutAria, type Shortcut } from "#src/canvas/ui/shortcut-tip.js";

	// =========================
	// TYPES
	// =========================
	interface Props extends Omit<HTMLButtonAttributes, "aria-label" | "children" | "disabled"> {
		/** The button's name, and its tooltip unless `tip` says otherwise. */
		label: string;
		/** The tooltip's words when they differ from the name. `false` for no tooltip. */
		tip?: string | false;
		/** The key that does the same: "V", or `["mod", "Z"]` for several pressed together. */
		shortcut?: Shortcut;
		/** The side the tooltip opens on. */
		side?: "top" | "right" | "bottom" | "left";
		/** Set on a button that stays on or off. */
		pressed?: boolean;
		/** Set on a button that opens something beside it. */
		expanded?: boolean;
		disabled?: boolean;
		/** Working: it pulses, takes no press and keeps focus. */
		busy?: boolean;
		/** As wide as its words, for a value such as the zoom. Put those words in `label` too. */
		readout?: boolean;
		ref?: HTMLButtonElement | null;
		/** The icon, or a readout's words. */
		children: Snippet;
	}

	// =========================
	// PROPS
	// =========================
	let {
		label,
		tip = label,
		shortcut,
		side = "top",
		pressed,
		expanded,
		disabled = false,
		busy = false,
		readout = false,
		type = "button",
		class: className,
		ref = $bindable(null),
		children,
		...restProps
	}: Props = $props();

	// =========================
	// DERIVED
	// =========================
	// An undefined value here leaves what a menu or toolbar trigger spread on the button.
	const own = $derived({
		type,
		"aria-label": label,
		"aria-keyshortcuts": shortcutAria(shortcut),
		"aria-pressed": pressed,
		"aria-expanded": expanded,
		disabled,
		class: ["cv-btn", readout && "cv-readout", className],
		...(busy && { "aria-busy": true, "aria-disabled": true, onclickcapture: ignore }),
	});

	// =========================
	// FUNCTIONS
	// =========================
	// Not `disabled`, which drops focus. Captured, so it runs before the caller's `onclick`.
	function ignore(event: MouseEvent) {
		event.preventDefault();
		event.stopImmediatePropagation();
	}
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
<!-- The tooltip's props come first: a trigger's own `data-state` is the one the look reads. -->
{#snippet button(tooltip: Record<string, unknown>)}
	<button bind:this={ref} {...mergeProps(tooltip, restProps, own)}>
		{@render children()}
	</button>
{/snippet}

{#if tip === false}
	{@render button({})}
{:else}
	<BarTooltip label={tip} name={label} {shortcut} {side}>
		{#snippet child({ props })}
			{@render button(props)}
		{/snippet}
	</BarTooltip>
{/if}
