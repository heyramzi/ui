<script lang="ts">
	// A span whose `text` shows as a tooltip on hover and on focus. A native title never
	// showed on focus, so the keyboard never reached it.
	import type { Snippet } from "svelte";
	import * as Tooltip from "#src/ui/tooltip/index.js";
	import { cn } from "#src/lib/utils.js";

	interface Props {
		/** Left out, the span is plain and takes no focus. */
		text?: string;
		class?: string;
		/** Runs on a click, for a hint that covers something you can press. */
		onclick?: (event: MouseEvent) => void;
		children: Snippet;
	}

	let { text, class: className, onclick, children }: Props = $props();
</script>

{#if text}
	<Tooltip.Root>
		<Tooltip.Trigger {onclick}>
			{#snippet child({ props })}
				<span
					{...props}
					class={cn("rounded-xs outline-none focus-visible:shadow-(--ring-focus)", className)}
				>
					{@render children()}
				</span>
			{/snippet}
		</Tooltip.Trigger>
		<Tooltip.Content>{text}</Tooltip.Content>
	</Tooltip.Root>
{:else}
	<span class={className}>{@render children()}</span>
{/if}
