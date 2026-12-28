<script lang="ts">
	import { untrack, type ComponentProps } from "svelte";
	import { TraceCollapsible as Raw } from "#src/shadcn/trace/index.js";

	let {
		ref = $bindable(null),
		open = $bindable(false),
		running = false,
		...restProps
	}: ComponentProps<typeof Raw> & {
		/** Opens the step when it starts and folds it when it ends. In between it stays as the person left it. */
		running?: boolean;
	} = $props();

	// Only a change of `running` moves it, so a click halfway through is left alone.
	let was = untrack(() => running && open);
	$effect(() => {
		if (running !== was) open = running;
		was = running;
	});
</script>

<Raw bind:ref bind:open {...restProps} />
