<script lang="ts" module>
	/** The overlay's radius and edge, as on a sheet, in place of shadcn's card radius and border. */
	const EDGE =
		"drop:data-[vaul-drawer-direction=bottom]:border-t drop:data-[vaul-drawer-direction=left]:border-r drop:data-[vaul-drawer-direction=right]:border-l drop:data-[vaul-drawer-direction=top]:border-b shadow-edge-overlay data-[vaul-drawer-direction=bottom]:rounded-t-2xl data-[vaul-drawer-direction=left]:rounded-r-2xl data-[vaul-drawer-direction=right]:rounded-l-2xl data-[vaul-drawer-direction=top]:rounded-b-2xl";

	/** shadcn's handle was a step off the panel, and dark hid it. */
	const HANDLE = "[&>div:first-child]:bg-foreground/20";
</script>

<script lang="ts">
	import { tick, type ComponentProps } from "svelte";
	import { DrawerContent as RawContent } from "#src/shadcn/drawer/index.js";

	// Named, or the packed types can't spell out the raw part's props.
	interface Props extends ComponentProps<typeof RawContent> {}

	let { ref = $bindable(null), class: className, onOpenAutoFocus, ...restProps }: Props = $props();

	async function focusPanel(event: Event) {
		onOpenAutoFocus?.(event);
		if (event.defaultPrevented) return;
		// vaul sets `ref` a moment later, and cancels the event unless the drawer has `autoFocus`.
		await tick();
		if (event.defaultPrevented) ref?.focus({ preventScroll: true });
	}
</script>

<!-- vaul leaves the focus on the button behind the drawer, so a screen reader never heard it open.
     The panel takes it, and not its first field, which would raise the keyboard on a phone. -->
<RawContent
	bind:ref
	class={[
		EDGE,
		HANDLE,
		"outline-none not-data-[vaul-drawer-direction=top]:pb-[env(safe-area-inset-bottom)]",
		className,
	]}
	onOpenAutoFocus={focusPanel}
	{...restProps}
/>
