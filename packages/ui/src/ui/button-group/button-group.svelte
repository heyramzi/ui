<script lang="ts" module>
	import { cn } from "#src/lib/utils.js";
	import {
		buttonGroupVariants as rawVariants,
		type ButtonGroupOrientation,
	} from "#src/shadcn/button-group/index.js";

	export type { ButtonGroupOrientation };

	/** The outer corners are Button's own. */
	const corners = (orientation: ButtonGroupOrientation = "horizontal") => [
		"has-[select[aria-hidden=true]:last-child]:[&>[data-slot=select-trigger]:last-of-type]:rounded-r-lg",
		orientation === "vertical"
			? "[&>[data-slot]:not(:has(~[data-slot]))]:rounded-b-lg!"
			: "[&>[data-slot]:not(:has(~[data-slot]))]:rounded-r-lg!",
	];

	export const buttonGroupVariants = (props?: Parameters<typeof rawVariants>[0]) =>
		cn(rawVariants(props), corners(props?.orientation));
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { ButtonGroup as RawButtonGroup } from "#src/shadcn/button-group/index.js";

	let {
		ref = $bindable(null),
		class: className,
		orientation = "horizontal",
		...restProps
	}: ComponentProps<typeof RawButtonGroup> = $props();
</script>

<RawButtonGroup bind:ref {orientation} class={[corners(orientation), className]} {...restProps} />
