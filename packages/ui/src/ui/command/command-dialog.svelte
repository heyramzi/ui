<script lang="ts" module>
	/** Search is the one dialog that must sit above the keyboard, so it stays at the top on a phone
	 * and hugs the safe area. */
	const PLACE =
		"rounded-2xl! top-[max(0.5rem,env(safe-area-inset-top))] right-2 bottom-auto left-2 w-auto max-h-[70svh] translate-y-0 gap-0 overflow-hidden p-0 sm:p-0";

	/** On a desk it's a third of the way down: a list that grows downward keeps its first row where
	 * the eye already is. */
	const PLACE_DESK =
		"sm:top-[14vh] sm:right-auto sm:left-1/2 sm:w-full sm:max-h-[min(32rem,72svh)] sm:max-w-[640px] sm:translate-y-0";

	/** A floating object: its edge is a lit rim and a shadow, and the surface is the Command inside.
	 * That surface is opaque. `.t-modal` sets `will-change: opacity`, so a blur here would read the
	 * empty box and never the page. */
	const EDGE = "border-0 bg-transparent shadow-edge-overlay";
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { cn } from "#src/lib/utils.js";
	import { CommandDialog as RawDialog } from "#src/shadcn/command/index.js";
	import * as Dialog from "#src/ui/dialog/index.js";
	import Command from "#src/ui/command/command.svelte";

	let {
		open = $bindable(false),
		ref = $bindable(null),
		value = $bindable(""),
		title = "Command Palette",
		description = "Search for a command to run...",
		showCloseButton = false,
		portalProps,
		children,
		class: className,
		...restProps
	}: ComponentProps<typeof RawDialog> = $props();
</script>

<!-- The same 2 parts as shadcn's, our Dialog around our Command. shadcn's own draws its raw ones, and
     takes no class for the backdrop or for the Command. Its title sits outside the dialog, so a
     screen reader found that heading on the page while the palette was shut. -->
<Dialog.Root bind:open {...restProps}>
	<Dialog.Content
		class={cn(PLACE, EDGE, PLACE_DESK, className)}
		data-command-dialog="true"
		overlayClass="t-instant"
		{showCloseButton}
		{portalProps}
	>
		<Dialog.Header class="sr-only">
			<Dialog.Title>{title}</Dialog.Title>
			<Dialog.Description>{description}</Dialog.Description>
		</Dialog.Header>
		<Command {...restProps} bind:value bind:ref {children} />
	</Dialog.Content>
</Dialog.Root>
