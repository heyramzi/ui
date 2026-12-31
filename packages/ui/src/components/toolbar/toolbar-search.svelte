<script lang="ts">
	// =========================
	// IMPORTS
	// =========================
	import { Input } from "#src/ui/input/index.js";
	import { MagnifyingGlass } from "phosphor-svelte";
	import { cn } from "#src/lib/utils.js";
	import { getToolbarDensity } from "#src/components/toolbar/toolbar-density.js";

	// =========================
	// TYPES
	// =========================
	interface Props {
		value: string;
		placeholder?: string;
		/** The box's accessible name. A placeholder isn't one, and it goes away once you type. */
		label?: string;
		class?: string;
	}

	// =========================
	// PROPS
	// =========================
	let {
		value = $bindable(""),
		placeholder = "Search...",
		label = "Search",
		class: extraClass,
	}: Props = $props();

	// =========================
	// EFFECTS
	// =========================
	const density = getToolbarDensity();
	$effect(() => {
		if (density) density.query = value;
	});
</script>

<!-- =========================== -->
<!-- MARKUP -->
<!-- =========================== -->
<!-- WHY: leading magnifying glass + a fixed height so every list page's toolbar
     keeps the same rhythm. -->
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
		class="pointer-events-none absolute top-1/2 left-2 size-3 -translate-y-1/2 text-muted-foreground"
		weight="bold"
		aria-hidden="true"
	/>
	<!-- Keyed to the pointer, not the viewport. On an iPad, 12px text makes
	     Safari zoom on focus and never zoom back. -->
	<Input
		bind:value
		{placeholder}
		aria-label={label}
		size="sm"
		class="pr-2.5 pl-7 text-ellipsis any-pointer-coarse:h-11 any-pointer-coarse:pl-7 any-pointer-coarse:text-base"
	/>
</div>
