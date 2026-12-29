<script lang="ts" module>
	/** shadcn's own, said again because a caller's `style` replaces it. */
	const COLORS =
		"--normal-bg: var(--color-popover); --normal-text: var(--color-popover-foreground); --normal-border: var(--color-border);";
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { cn } from "#src/lib/utils.js";
	import { Toaster as RawToaster } from "#src/shadcn/sonner/index.js";

	// Named, or the packed types can't spell out the raw part's props.
	interface Props extends ComponentProps<typeof RawToaster> {}

	let { style, class: className, ...restProps }: Props = $props();
</script>

<!-- Under reduced motion the loader breathes in place: a ring held still reads as a broken icon. -->
<RawToaster
	class={cn("toaster group motion-reduce:[&_.sonner-loader>svg]:animate-pulse!", className)}
	style="{COLORS} {style ?? ''}"
	{...restProps}
/>

<!-- Sonner types these out, unlayered: a system font, 8px and 4px corners, a black focus ring that
     vanishes in dark, and a description grey picked by its `theme` prop, which goes unreadable
     where the page is dark and the prop isn't. -->
<style>
	@layer theme, base, components, utilities;

	:global(ol[data-sonner-toaster]) {
		--border-radius: var(--radius-xl);
		font-family: inherit;
	}

	:global(
		[data-sonner-toaster]
			[data-sonner-toast][data-styled="true"]:not([data-rich-colors="true"])
			[data-description]
	) {
		color: var(--color-muted-foreground);
	}

	:global([data-sonner-toaster] [data-sonner-toast][data-styled="true"] [data-button]) {
		border: 1px solid var(--color-border);
		border-radius: var(--radius-sm);
		background: transparent;
		color: var(--color-popover-foreground);
	}

	@media (hover: hover) {
		:global([data-sonner-toaster] [data-sonner-toast][data-styled="true"] [data-button]:hover) {
			background: var(--color-accent);
		}
	}

	:global(
		[data-sonner-toaster] [data-sonner-toast][data-styled="true"] [data-button]:focus-visible
	) {
		box-shadow: var(--ring-focus);
	}

	:global([data-sonner-toaster] [data-sonner-toast][data-styled="true"]) {
		box-shadow: var(--elev-raised);
	}

	/* A toast takes focus too, and keeps the shadow it floats on. */
	:global([data-sonner-toaster] [data-sonner-toast][data-styled="true"]:focus-visible) {
		box-shadow: var(--ring-focus), var(--elev-raised);
	}

	/* High contrast mode drops shadows, so there the ring is an outline. */
	@media (forced-colors: active) {
		:global([data-sonner-toaster] [data-sonner-toast][data-styled="true"]:focus-visible),
		:global(
			[data-sonner-toaster] [data-sonner-toast][data-styled="true"] [data-button]:focus-visible
		) {
			outline: 2px solid Highlight;
			outline-offset: 1px;
		}
	}

	/* The button draws 24px tall, so on touch its hit area grows to 44. */
	@media (any-pointer: coarse) {
		:global([data-sonner-toaster] [data-sonner-toast][data-styled="true"] [data-button]) {
			position: relative;
		}
		:global([data-sonner-toaster] [data-sonner-toast][data-styled="true"] [data-button]::after) {
			content: "";
			position: absolute;
			inset: -10px;
		}
	}

	/* shadcn draws its icons itself, so their colour is set from here. `richColors` tints the whole
	   toast and brings its own ink, so the icon takes that there. In a layer, a class on a toast's
	   own icon still wins. */
	@layer components {
		:global(
			[data-sonner-toast][data-type="success"]:not([data-rich-colors="true"]) [data-icon] > svg
		) {
			color: var(--color-success);
		}

		:global(
			[data-sonner-toast][data-type="error"]:not([data-rich-colors="true"]) [data-icon] > svg
		) {
			color: var(--color-destructive);
		}

		:global(
			[data-sonner-toast][data-type="info"]:not([data-rich-colors="true"]) [data-icon] > svg
		) {
			color: var(--color-info);
		}

		:global(
			[data-sonner-toast][data-type="warning"]:not([data-rich-colors="true"]) [data-icon] > svg
		) {
			color: var(--color-warning);
		}
	}
</style>
