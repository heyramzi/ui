<script lang="ts" module>
	/** The kit's scrim and its fade, in place of shadcn's keyframes, which can't turn back halfway. */
	const SCRIM =
		"drop:data-open:animate-in drop:data-closed:animate-out drop:data-closed:fade-out-0 drop:data-open:fade-in-0 drop:bg-black/10 drop:duration-100 drop:supports-backdrop-filter:backdrop-blur-xs t-modal-backdrop";
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { DialogOverlay as RawOverlay } from "#src/shadcn/dialog/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawOverlay> = $props();
</script>

<RawOverlay bind:ref class={[SCRIM, className]} {...restProps} />
