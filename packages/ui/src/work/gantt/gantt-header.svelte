<script lang="ts">
	import { ganttLooks } from "#src/components/work-parts/looks.js";
	import { cn } from "#src/lib/utils.js";
	import type { GanttDay, Layout } from "#src/work/gantt/logic.js";

	interface Props {
		layout: Layout;
		days: GanttDay[];
		months: { key: string; label: string; i: number; length: number }[];
		labelHeading: string;
		locale: string;
		/** On the plain page: a white header with rules. Off, it sits on the grey well with none. */
		flat: boolean;
		corner?: HTMLDivElement;
	}

	let { layout, days, months, labelHeading, locale, flat, corner = $bindable() }: Props = $props();

	let weekdayFormat = $derived(
		new Intl.DateTimeFormat(locale, { weekday: "narrow", timeZone: "UTC" }),
	);
</script>

<!-- Months over days, pinned to the top. -->
<div
	class={cn(
		"sticky top-0 z-30 flex",
		flat ? "border-b border-border bg-card" : "h-16 min-w-full bg-(--g-well)",
	)}
>
	<div
		bind:this={corner}
		class={cn(
			"sticky left-0 z-10 flex w-(--g-label) shrink-0 items-end px-3 text-xs font-medium text-muted-foreground",
			flat ? "border-r border-border bg-card pb-2" : "bg-(--g-well) pb-2.5",
		)}
	>
		{labelHeading}
	</div>
	<div class="relative shrink-0" style:width="{layout.timelineWidth}px">
		<div class={cn("relative h-7", flat && "border-b border-border/60")}>
			{#each months as month (month.key)}
				<div
					class={cn("absolute inset-y-0", flat && "border-l border-border/60 first:border-l-0")}
					style:left="{month.i * layout.dayWidth}px"
					style:width="{month.length * layout.dayWidth}px"
				>
					<span
						class="sticky left-(--g-label) inline-block px-2 pt-1.5 text-xs font-medium whitespace-nowrap text-foreground"
					>
						{month.label}
					</span>
				</div>
			{/each}
		</div>
		<div class="flex h-8">
			{#each days as d (d.day)}
				{const isToday = $derived(d.day === layout.todayDay)}
				<!-- Narrow days number the Mondays, and today on the well, which hides a Monday it would touch. -->
				{const crowded = $derived(
					!flat && Math.abs(d.day - layout.todayDay) * layout.dayWidth < 24,
				)}
				{const showNumber = $derived(layout.dayWidth >= 18 || (crowded ? isToday : d.wd === 1))}
				<div
					class={cn(
						"relative flex shrink-0 flex-col items-center justify-center text-[10px] leading-none tabular-nums",
						d.weekend ? "text-muted-foreground/85" : "text-muted-foreground",
						flat && layout.dayWidth < 18 && d.wd === 1 && "border-l border-border/60",
					)}
					style:width="{layout.dayWidth}px"
				>
					{#if layout.dayWidth >= 26}
						<span class="mb-0.5">{weekdayFormat.format(new Date(d.day * 86_400_000))}</span>
					{/if}
					{#if showNumber}
						<span
							class={cn(
								"grid h-4 min-w-4 place-items-center px-1 font-medium",
								ganttLooks.day,
								layout.dayWidth < 18 && "absolute whitespace-nowrap",
								layout.dayWidth < 18 && (flat ? "left-1" : "left-1/2 -translate-x-1/2"),
								isToday &&
									"bg-primary text-primary-foreground forced-colors:outline-1 forced-colors:outline-solid",
							)}
						>
							{d.date}
						</span>
					{/if}
				</div>
			{/each}
		</div>
	</div>
</div>
