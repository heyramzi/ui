<script lang="ts" module>
	/** The thumb takes no class of its own, so its bar colours it: a field's edge and hover, and
	 * system colours in high contrast mode, where any other fill vanishes. */
	export const BAR = [
		"transition-opacity duration-fast ease-smooth-out starting:opacity-0 data-[state=hidden]:opacity-0 data-[state=hidden]:duration-quick",
		"*:data-[slot=scroll-area-thumb]:bg-input *:data-[slot=scroll-area-thumb]:transition-[background-color] *:data-[slot=scroll-area-thumb]:duration-quick *:data-[slot=scroll-area-thumb]:ease-smooth-out",
		"hover:*:data-[slot=scroll-area-thumb]:bg-foreground/60",
		"forced-colors:*:data-[slot=scroll-area-thumb]:bg-[ButtonText] forced-colors:hover:*:data-[slot=scroll-area-thumb]:bg-[Highlight]",
	].join(" ");
</script>

<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { ScrollAreaScrollbar as RawScrollbar } from "#src/shadcn/scroll-area/index.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof RawScrollbar> = $props();
</script>

<RawScrollbar bind:ref class={[BAR, className]} {...restProps} />
