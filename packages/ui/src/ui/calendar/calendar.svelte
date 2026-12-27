<script lang="ts">
	import "#src/ui/calendar/calendar.css";
	import type { ComponentProps } from "svelte";
	import { Calendar as Raw } from "#src/shadcn/calendar/index.js";
	import Day from "#src/ui/calendar/calendar-day.svelte";

	let {
		ref = $bindable(null),
		value = $bindable(),
		placeholder = $bindable(),
		class: className,
		day = ownDay,
		// Monday first and six rows always: a five-week month would otherwise resize
		// the popover as the reader pages through the year.
		weekStartsOn = 1,
		fixedWeeks = true,
		...restProps
	}: ComponentProps<typeof Raw> & {
		/** The arrows are always ghosts: calendar.css draws them. */
		buttonVariant?: never;
	} = $props();
</script>

{#snippet ownDay()}
	<Day />
{/snippet}

<!-- `value` is a union TypeScript loses once it's taken apart to be bindable, hence the cast. -->
<Raw
	bind:ref
	bind:value={value as never}
	bind:placeholder
	{day}
	{weekStartsOn}
	{fixedWeeks}
	class={["bg-card", className]}
	{...restProps}
/>
