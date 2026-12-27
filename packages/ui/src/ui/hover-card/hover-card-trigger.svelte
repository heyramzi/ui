<script lang="ts">
	import type { ComponentProps } from "svelte";
	import { HoverCardTrigger as RawTrigger } from "#src/shadcn/hover-card/index.js";

	let {
		ref = $bindable(null),
		child: custom,
		children,
		...restProps
	}: ComponentProps<typeof RawTrigger> = $props();
</script>

<!-- bits-ui calls every trigger a button, so a screen reader never said this one was a link. -->
<RawTrigger bind:ref {...restProps}>
	{#snippet child({ props })}
		{#if custom}
			{@render custom({ props })}
		{:else}
			<a {...props} role={props.href ? undefined : "button"}>{@render children?.()}</a>
		{/if}
	{/snippet}
</RawTrigger>
