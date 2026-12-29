<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import type { Snippet } from "svelte";
	import type { HTMLAttributes, MouseEventHandler } from "svelte/elements";
	import { CaretRight } from "phosphor-svelte";
	import FoldArrow from "#src/components/work-parts/fold-arrow.svelte";
	import { workLooks } from "#src/components/work-parts/looks.js";
	import { cn } from "#src/lib/utils.js";

	// =========================
	// TYPES
	// =========================
	// `title`, `tabindex` and any `data-*` pass through. With no `href`, `onclick` or
	// `type` the row is plain text, so a list can mix rows that open and rows that don't.
	interface Props extends Omit<HTMLAttributes<HTMLElement>, "class" | "children"> {
		label?: string;
		/** One quiet line under the label. */
		description?: string | null;
		/** The row's own content, in place of `label` and `description`: a marked name, a bar. */
		children?: Snippet;
		/** Ahead of the label: an icon, a dot, a tile, an index. A bare icon is drawn at 16px. */
		leading?: Snippet;
		/** At the row's end: a count, an amount, a badge. Never a button, since the row is one. */
		end?: Snippet;
		/** Makes the row a link. */
		href?: string;
		/** Makes the row a button. Beside `href` the row stays a link. */
		onclick?: MouseEventHandler<HTMLElement> | null;
		/** `submit` sends the form around the row. */
		type?: "button" | "submit";
		/** A caret at the end, for a row that opens something. */
		caret?: boolean;
		/** Set on a row that folds what's under it: the caret turns and the state is announced. */
		expanded?: boolean;
		/** The row whose page or record is open. */
		active?: boolean;
		/** Set on a row that turns something on and off, such as a filter. */
		pressed?: boolean;
		disabled?: boolean;
		/** `default` is one line at 32px. `roomy` is 44px, for a tile or a figure over a figure. */
		density?: "default" | "roomy";
		class?: string;
	}

	// =========================
	// PROPS
	// =========================
	let {
		label,
		description,
		children,
		leading,
		end,
		href,
		type,
		caret = false,
		expanded,
		active = false,
		pressed,
		disabled = false,
		density = "default",
		onclick,
		class: className,
		...restProps
	}: Props = $props();

	// =========================
	// DERIVED
	// =========================
	let on = $derived(active || pressed === true);
	let interactive = $derived(Boolean(href || onclick || type));
	let rowClass = $derived(
		cn(
			"flex w-full items-center px-2 text-left text-sm",
			density === "roomy"
				? "min-h-11 gap-3 py-2"
				: "min-h-8 gap-2 py-1 any-pointer-coarse:min-h-11",
			workLooks.row,
			interactive && [workLooks.rowPress, "hover:bg-foreground/4"],
			// High contrast mode drops a fill, so there the open row takes the system's highlight.
			on &&
				"bg-foreground/6 font-medium text-foreground hover:bg-foreground/6 dark:bg-foreground/10 dark:hover:bg-foreground/10 forced-colors:forced-color-adjust-none forced-colors:bg-[Highlight]! forced-colors:text-[HighlightText]! forced-colors:**:text-[HighlightText]! forced-colors:focus-visible:outline-[HighlightText]!",
			disabled && "pointer-events-none opacity-50",
			className,
		),
	);
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
{#snippet content()}
	{#if leading}
		<span
			class={cn(
				"flex shrink-0 items-center [&>svg:not([class*='size-'])]:size-4",
				!on && "text-muted-foreground",
			)}
		>
			{@render leading()}
		</span>
	{/if}
	<span class="min-w-0 flex-1">
		{#if children}
			{@render children()}
		{:else}
			<span class="block truncate" title={label}>{label}</span>
			{#if description}
				<span class="block truncate text-xs font-normal text-muted-foreground" title={description}>
					{description}
				</span>
			{/if}
		{/if}
	</span>
	{#if end}
		<span
			class="flex shrink-0 items-center gap-1.5 text-xs font-normal text-muted-foreground tabular-nums"
		>
			{@render end()}
		</span>
	{/if}
	{#if expanded !== undefined}
		<FoldArrow open={expanded} class="text-muted-foreground" />
	{:else if caret}
		<CaretRight aria-hidden="true" class="size-3.5 shrink-0 text-muted-foreground" />
	{/if}
{/snippet}

{#if href}
	<!-- A link can't be disabled, so it loses its address and says so. -->
	<a
		href={disabled ? undefined : href}
		role={disabled ? "link" : undefined}
		aria-disabled={disabled || undefined}
		aria-current={active ? "page" : undefined}
		class={rowClass}
		onclick={disabled ? undefined : onclick}
		{...restProps}
	>
		{@render content()}
	</a>
{:else if interactive}
	<button
		type={type ?? "button"}
		{disabled}
		aria-current={active ? "true" : undefined}
		aria-pressed={pressed}
		aria-expanded={expanded}
		class={rowClass}
		{onclick}
		{...restProps}
	>
		{@render content()}
	</button>
{:else}
	<div class={rowClass} {...restProps}>
		{@render content()}
	</div>
{/if}
