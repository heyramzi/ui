<script lang="ts" module>
	/* Built from bits-ui, since shadcn's search line takes no class for its box, puts the glyph after
	 * the field and has no place for `trailing`.
	 *
	 * No ring: the field has no edge of its own, so one drew a rounded box inside a popover that was
	 * already the focused surface. The brand caret carries focus instead. */
	const FIELD =
		"focus-visible:shadow-none caret-brand placeholder:text-muted-foreground w-full bg-transparent outline-hidden disabled:cursor-not-allowed disabled:opacity-50";

	/** A combobox's search line is 36px, and 44px for a finger. On a phone its text is 16px, so iOS
	 * doesn't zoom in. `lg` is the palette's header, on the dialog title's step. */
	const SIZE = {
		default: {
			row: "px-3",
			field: "py-2 text-base any-pointer-coarse:py-2.5 md:text-(length:--text-control)",
		},
		lg: { row: "px-4", field: "py-3.5 text-base" },
	};
</script>

<script lang="ts">
	import type { Snippet } from "svelte";
	import { Command as CommandPrimitive } from "bits-ui";
	import { MagnifyingGlass } from "phosphor-svelte";
	import { cn } from "#src/lib/utils.js";

	let {
		ref = $bindable(null),
		class: className,
		size = "default",
		trailing,
		value = $bindable(""),
		...restProps
		// WHY Omit: the HTML input `size` attribute is a character count, and the
		// intersection with it collapses this union to never.
	}: Omit<CommandPrimitive.InputProps, "size"> & {
		/** `lg` is the standalone search header; `default` is a combobox popover. */
		size?: keyof typeof SIZE;
		/** Right-aligned affordances: a dismiss hint, a close button, a scope chip. */
		trailing?: Snippet;
	} = $props();
</script>

<div
	data-slot="command-input-wrapper"
	class={cn("border-border/70 flex items-center gap-2.5 border-b", SIZE[size].row)}
>
	<MagnifyingGlass aria-hidden="true" size={16} class="text-muted-foreground shrink-0" />
	<CommandPrimitive.Input
		data-slot="command-input"
		class={cn(FIELD, SIZE[size].field, className)}
		bind:ref
		{...restProps}
		bind:value
	/>
	{#if trailing}
		<div class="flex shrink-0 items-center gap-1.5">
			{@render trailing()}
		</div>
	{/if}
</div>
