<script lang="ts">
	import { ProgressiveBlur } from "@heyramzi/ui/effects/progressive-blur";
	import { StatusBadge } from "@heyramzi/ui/status";

	const tasks = [
		["Send the March invoice", "Done"],
		["Book the photographer", "In progress"],
		["Fix the menu on phones", "In progress"],
		["Write the about page", "To do"],
		["Pick 3 photos for the header", "To do"],
		["Check the opening hours", "Done"],
		["Move the domain", "To do"],
		["Reply to the florist", "In progress"],
		["Add the wine list", "To do"],
		["Test the booking form", "To do"],
	] as const;
	const tone = { Done: "success", "In progress": "info", "To do": "neutral" } as const;
</script>

<!-- The blur sits over the list and lets the pointer through, so the list still scrolls. The ring is
     on the box, because the box would clip one drawn on the list. -->
<div
	class="has-[ul:focus-visible]:shadow-(--ring-focus) relative w-full max-w-sm overflow-hidden rounded-xl border border-border bg-card"
>
	<!-- A keyboard can only scroll a list it can focus. -->
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<ul
		class="h-72 overflow-y-auto py-10 [scrollbar-width:none] focus-visible:outline-none"
		aria-label="Tasks"
		tabindex="0"
	>
		{#each tasks as [name, status] (name)}
			<li class="flex h-11 items-center justify-between gap-4 px-4 text-sm">
				<span class="truncate">{name}</span>
				<StatusBadge tone={tone[status]}>{status}</StatusBadge>
			</li>
		{/each}
	</ul>
	<ProgressiveBlur direction="top" class="absolute inset-x-0 top-0 h-16 rounded-t-[inherit]" />
	<ProgressiveBlur class="absolute inset-x-0 bottom-0 h-20 rounded-b-[inherit]" />
</div>
