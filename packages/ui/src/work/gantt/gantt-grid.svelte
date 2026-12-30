<script lang="ts">
	import { ganttLooks } from "#src/components/work-parts/looks.js";
	import { cn } from "#src/lib/utils.js";
	import { dayX, type Arrow, type GanttDay, type Layout } from "#src/work/gantt/logic.js";

	interface Props {
		layout: Layout;
		days: GanttDay[];
		arrows: Arrow[];
		rowCount: number;
		/** The row id the pointer is over, so its arrows light up. */
		hoveredId: string | null;
		/** The id being dragged. */
		draggingId: string | null;
		/** Draws the week lines and the today dot. On the well the weekend bands carry the weeks. */
		flat: boolean;
	}

	let { layout, days, arrows, rowCount, hoveredId, draggingId, flat }: Props = $props();
</script>

<!-- The layer behind every row: weekends, week lines, the today line and arrows. -->
<div
	class="pointer-events-none absolute inset-y-0 left-(--g-label)"
	style:width="{layout.timelineWidth}px"
	aria-hidden="true"
>
	{#each days as d (d.day)}
		{#if d.weekend}
			<div
				class="absolute inset-y-0 bg-foreground/[0.025]"
				style:left="{d.i * layout.dayWidth}px"
				style:width="{layout.dayWidth}px"
			></div>
		{/if}
		{#if flat && d.wd === 1}
			<div
				class="absolute inset-y-0 w-px bg-border/70"
				style:left="{d.i * layout.dayWidth}px"
			></div>
		{/if}
	{/each}
	{#if layout.todayDay >= layout.first && layout.todayDay <= layout.last}
		<div
			class="g-today absolute inset-y-0 w-px bg-primary"
			style:left="{dayX(layout, layout.todayDay) + layout.dayWidth / 2}px"
		>
			{#if flat}
				<span
					class={cn("absolute -top-1 -left-[3px] size-[7px] bg-primary", ganttLooks.day)}
				></span>
			{/if}
		</div>
	{/if}
	<svg
		class="absolute inset-0 overflow-visible"
		width={layout.timelineWidth}
		height={rowCount * layout.rowHeight}
	>
		{#each arrows as arrow (arrow.key)}
			{const lit = $derived(
				hoveredId === arrow.from ||
					hoveredId === arrow.to ||
					draggingId === arrow.from ||
					draggingId === arrow.to,
			)}
			<g class={["g-arrow", { "g-arrow-lit": lit }]}>
				<path d={arrow.d} pathLength="1" fill="none" stroke-width="1.5" class="g-arrow-line"></path>
				<path
					d={arrow.head}
					fill="none"
					stroke-width="1.5"
					stroke-linecap="round"
					stroke-linejoin="round"
					class="g-arrow-head"
				></path>
			</g>
		{/each}
	</svg>
</div>

<style>
	@layer theme, base, components, utilities;

	@layer components {
		.g-today {
			transform-origin: top;
			animation: g-today-in var(--duration-slow) var(--ease-smooth-out) backwards;
		}

		.g-arrow {
			stroke: color-mix(in oklab, var(--color-muted-foreground, gray) 55%, transparent);
			transition: stroke var(--duration-quick) var(--ease-smooth-out);
		}

		.g-arrow-lit {
			stroke: var(--color-foreground, currentColor);
		}

		.g-arrow-line {
			stroke-dasharray: 1;
			stroke-dashoffset: 0;
			animation: g-draw var(--duration-slow) var(--ease-smooth-out) var(--duration-slow) backwards;
		}

		.g-arrow-head {
			animation: g-fade var(--duration-quick) var(--ease-smooth-out) calc(2 * var(--duration-slow))
				backwards;
		}

		@media (forced-colors: active) {
			.g-today {
				forced-color-adjust: none;
				background: Highlight;
			}
		}

		@media (prefers-reduced-motion: reduce) {
			.g-today,
			.g-arrow-line,
			.g-arrow-head {
				animation: none;
			}
		}
	}

	@keyframes g-today-in {
		from {
			transform: scaleY(0);
		}
	}

	@keyframes g-draw {
		from {
			stroke-dashoffset: 1;
		}
	}

	@keyframes g-fade {
		from {
			opacity: 0;
		}
	}
</style>
