<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import { Input } from "#src/shadcn/input/index.js";
	import { MagnifyingGlass } from "phosphor-svelte";
	import { cn } from "#src/lib/utils.js";

	// =========================
	// TYPES
	// =========================
	interface Props {
		value: string;
		placeholder?: string;
		/** The box's accessible name. A placeholder isn't one, and it goes away once you type. */
		label?: string;
		size?: "sm" | "default";
		class?: string;
	}

	// =========================
	// PROPS
	// =========================
	let {
		value = $bindable(""),
		placeholder = "Search...",
		label = "Search",
		size = "default",
		class: extraClass,
	}: Props = $props();
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
<!-- WHY: leading magnifying glass + a fixed height so every list page's toolbar
     keeps the same rhythm; size="sm" matches the compact filter chips and
     tabs used on dense list pages. -->
<!-- Drops the caller's desk width once the toolbar row breaks, read from the
     shell's container. Outside the shell the caller's width stands. -->
<div
	class={cn(
		"relative",
		extraClass,
		"@max-3xl/toolbar:w-auto @max-3xl/toolbar:min-w-0 @max-3xl/toolbar:flex-1",
	)}
>
	<MagnifyingGlass
		class={cn(
			"pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted-foreground",
			size === "sm" ? "left-2 size-3" : "left-2 size-3",
		)}
		weight="bold"
		aria-hidden="true"
	/>
	<!-- Keyed to the pointer, not the viewport. On an iPad, 12px text makes
	     Safari zoom on focus and never zoom back. -->
	<Input
		bind:value
		{placeholder}
		aria-label={label}
		class={cn(
			"w-full",
			size === "sm" ? "h-7 pl-7 pr-2.5 text-xs" : "h-7 pl-7 pr-2.5 text-xs",
			"any-pointer-coarse:h-11 any-pointer-coarse:text-base",
		)}
	/>
</div>
