<script lang="ts">
	import type { Snippet } from "svelte";
	import { Button } from "@heyramzi/ui/shadcn/button";
	import { Kbd } from "@heyramzi/ui/shadcn/kbd";
	import * as Tooltip from "@heyramzi/ui/shadcn/tooltip";

	// One button of the stage's toolbar: a glyph, and its name on hover.
	let {
		label,
		shortcut,
		icon = true,
		disabled = false,
		class: className,
		onclick,
		children,
	}: {
		label: string;
		/** The single key that does the same. */
		shortcut?: string;
		/** Off for a button that shows a value. */
		icon?: boolean;
		disabled?: boolean;
		class?: string;
		onclick: () => void;
		children: Snippet;
	} = $props();
</script>

<Tooltip.Root>
	<Tooltip.Trigger>
		{#snippet child({ props })}
			<Button
				{...props}
				variant="ghost"
				size="sm"
				{icon}
				{disabled}
				{onclick}
				aria-label={label}
				aria-keyshortcuts={shortcut?.toLowerCase()}
				class={["text-muted-foreground hover:text-foreground", className]}
			>
				{@render children()}
			</Button>
		{/snippet}
	</Tooltip.Trigger>
	<Tooltip.Content side="top" sideOffset={10} class="flex items-center gap-2">
		{label}
		{#if shortcut}<Kbd>{shortcut}</Kbd>{/if}
	</Tooltip.Content>
</Tooltip.Root>
