<script lang="ts" module>
	/** The kit's modal motion, in place of shadcn's keyframes, which can't turn back halfway. */
	const MOTION =
		"drop:data-open:animate-in drop:data-closed:animate-out drop:data-closed:fade-out-0 drop:data-open:fade-in-0 drop:data-closed:zoom-out-95 drop:data-open:zoom-in-95 drop:duration-100 t-modal";

	/** Centred by its margins, 16px off each side of a phone. */
	const PLACE =
		"drop:-translate-x-1/2 drop:-translate-y-1/2 drop:data-[size=default]:max-w-xs drop:data-[size=sm]:max-w-xs drop:data-[size=default]:sm:max-w-lg inset-0 m-auto h-fit max-w-[calc(100%-2rem)] sm:max-w-md";

	/** The dialog's surface: the edge and depth from `shadow-edge-overlay`, the overlay radius.
	 * A long text scrolls inside it, and a banded footer follows the bottom corners. */
	const SURFACE =
		"drop:ring-1 drop:ring-foreground/10 max-h-[calc(100svh-2rem)] gap-4 overflow-y-auto overscroll-contain rounded-2xl text-sm shadow-edge-overlay";

	/** Same padding variable as the dialog, so `AlertDialog.Footer band` reads one number. */
	const PAD = "[--dialog-pad:1.25rem] sm:[--dialog-pad:1.5rem] p-(--dialog-pad)";
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { AlertDialogContent as RawContent } from "#src/shadcn/alert-dialog/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: Omit<ComponentProps<typeof RawContent>, "size"> = $props();
</script>

<!-- shadcn mounts the backdrop itself and hands it no class: animations/modal.css dresses it. -->
<RawContent bind:ref class={[MOTION, PLACE, SURFACE, PAD, className]} {...restProps} />
