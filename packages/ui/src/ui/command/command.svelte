<script lang="ts">
	import { onMount, tick, type ComponentProps } from "svelte";
	import { revealInScroller } from "#src/lib/reveal-in-scroller.js";
	import { Command as RawCommand } from "#src/shadcn/command/index.js";

	let {
		api = $bindable(null),
		ref = $bindable(null),
		value = $bindable(""),
		class: className,
		...restProps
	}: ComponentProps<typeof RawCommand> = $props();

	// bits-ui scrolls the page with the list on mount (TSK-5090), so that's off. A list opened on a
	// chosen value still has a row to show, and only the list moves.
	onMount(async () => {
		if (!value) return;
		await tick();
		const row = ref?.querySelector<HTMLElement>("[data-command-item][data-selected]");
		if (row) revealInScroller(row, "center");
	});
</script>

<RawCommand
	bind:api
	bind:value
	bind:ref
	disableInitialScroll
	class={["p-0", className]}
	{...restProps}
/>
