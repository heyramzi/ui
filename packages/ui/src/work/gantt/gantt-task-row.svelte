<script lang="ts" generics="T">
	import FoldArrow from "#src/components/work-parts/fold-arrow.svelte";
	import { ganttLooks, workLooks } from "#src/components/work-parts/looks.js";
	import { Button } from "#src/ui/button/index.js";
	import { cn } from "#src/lib/utils.js";
	import type { Snippet } from "svelte";
	import { Flag } from "phosphor-svelte";
	import type { GanttChange, GanttLabelContext } from "#src/work/task-types.js";
	import GanttBar from "#src/work/gantt/gantt-bar.svelte";
	import {
		barWidth,
		dayX,
		type Drag,
		type Layout,
		type Span,
		type TaskRow,
	} from "#src/work/gantt/logic.js";
	import "#src/work/gantt/gantt.css";

	interface Props<T> {
		row: TaskRow<T>;
		layout: Layout;
		title: string;
		hue: string;
		progress: number;
		milestone: boolean;
		/** Set when tasks nest: the label column indents and shows a fold button. */
		nested: boolean;
		indent: number;
		staggerCap: number;
		inlineTitleMin: number;
		noDatesLabel: string;
		hovered: boolean;
		tipBelow: boolean;
		viewLeft: number;
		drag: Drag | null;
		setDrag: (drag: Drag | null) => void;
		onHover: (id: string, on: boolean) => void;
		onToggle: (id: string) => void;
		onDatesChange?: (id: string, change: GanttChange) => void | Promise<void>;
		onSelect?: (id: string) => void;
		onMoved?: (id: string, span: Span) => void;
		renderLabel?: Snippet<[T, GanttLabelContext]>;
		describe: (span: Span) => string;
	}

	let {
		row,
		layout,
		title,
		hue,
		progress,
		milestone,
		nested,
		indent,
		staggerCap,
		inlineTitleMin,
		noDatesLabel,
		hovered,
		tipBelow,
		viewLeft,
		drag,
		setDrag,
		onHover,
		onToggle,
		onDatesChange,
		onSelect,
		onMoved,
		renderLabel,
		describe,
	}: Props<T> = $props();

	let ctx = $derived({ depth: row.depth, hasChildren: row.hasChildren, open: row.open });
	let span = $derived(row.span);
	let hot = $derived(hovered || drag?.id === row.id);
</script>

<div
	role="listitem"
	class={["g-row relative flex border-b border-border/40 last:border-b-0", { "g-row-hot": hot }]}
	style:height="{layout.rowHeight}px"
>
	<div
		class="sticky left-0 z-10 flex w-(--g-label) shrink-0 items-center gap-2 border-r border-border bg-card px-3 text-sm"
		style:padding-inline-start={nested ? `${row.depth * indent + 12}px` : undefined}
	>
		{#if nested}
			{#if row.hasChildren}
				<Button
					variant="ghost"
					size="sm"
					icon
					aria-expanded={row.open}
					aria-label="{row.open ? 'Fold' : 'Unfold'} {title}"
					onclick={() => onToggle(row.id)}
					class={cn("-ml-1.5 size-6 text-muted-foreground", workLooks.foldButton)}
				>
					<FoldArrow open={row.open} />
				</Button>
			{:else}
				<span class="-ml-1 size-5 shrink-0" aria-hidden="true"></span>
			{/if}
		{/if}
		{#if renderLabel}
			{@render renderLabel(row.item, ctx)}
		{:else}
			<span class="truncate text-foreground">{title}</span>
		{/if}
	</div>
	<div class="relative shrink-0" style:width="{layout.timelineWidth}px">
		{#if !span}
			<span
				class="pointer-events-none absolute top-1/2 -translate-y-1/2 text-xs whitespace-nowrap text-muted-foreground"
				style:left="{Math.max(dayX(layout, layout.todayDay) + layout.dayWidth / 2, 0) + 8}px"
			>
				{noDatesLabel}
			</span>
		{:else if milestone && row.own}
			<button
				type="button"
				aria-label="{title}, {describe(span)}"
				title="{title}, {describe(span)}"
				class={cn(
					"g-flag g-hit absolute top-1/2 grid size-6 any-pointer-coarse:w-11 -translate-x-1/2 -translate-y-1/2 place-items-center focus-visible:shadow-(--ring-focus)",
					ganttLooks.mark,
				)}
				style:--g-hue={hue}
				style:left="{dayX(layout, span.end) + layout.dayWidth / 2}px"
				onclick={() => onSelect?.(row.id)}
				onpointerenter={() => onHover(row.id, true)}
				onpointerleave={() => onHover(row.id, false)}
			>
				<span class="size-5 [&>svg]:size-full" aria-hidden="true">
					<Flag aria-hidden="true" weight="fill" />
				</span>
			</button>
		{:else if !row.own}
			<!-- A parent with no dates of its own: the span of what is below it. Not draggable. -->
			<button
				type="button"
				aria-label="{title}, {describe(span)}"
				title="{title}, {describe(span)}"
				class={cn(
					"g-derived g-enter g-hit absolute top-1/2 -translate-y-1/2 focus-visible:shadow-(--ring-focus)",
					ganttLooks.mark,
				)}
				style:--g-hue={hue}
				style:--g-i={Math.min(row.order, staggerCap)}
				style:left="{dayX(layout, span.start) + layout.inset}px"
				style:width="{barWidth(span, layout)}px"
				style:height="{Math.max(layout.rowHeight - 24, 10)}px"
				onclick={() => onSelect?.(row.id)}
				onpointerenter={() => onHover(row.id, true)}
				onpointerleave={() => onHover(row.id, false)}
			></button>
		{:else}
			<GanttBar
				id={row.id}
				{title}
				{span}
				{hue}
				{progress}
				order={row.order}
				{layout}
				{staggerCap}
				{inlineTitleMin}
				{tipBelow}
				{viewLeft}
				{drag}
				{setDrag}
				{onHover}
				{onDatesChange}
				{onSelect}
				{onMoved}
				{describe}
			/>
		{/if}
	</div>
</div>

<style>
	@layer theme, base, components, utilities;

	@layer components {
		.g-row {
			transition: background-color var(--duration-quick) var(--ease-smooth-out);
		}

		.g-row-hot {
			background: color-mix(in oklab, var(--color-foreground, currentColor) 3%, transparent);
		}

		/* A summary of what is below: an outline, so it never reads as a task you can drag. */
		.g-derived {
			background: color-mix(in oklab, var(--g-hue) 10%, transparent);
			box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--g-hue) 45%, transparent);
		}

		.g-flag {
			color: var(--g-hue);
		}

		/* High contrast drops fills and shadows, so the span would vanish. */
		@media (forced-colors: active) {
			.g-derived {
				border: 1px dashed;
			}
		}
	}
</style>
