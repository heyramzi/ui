<script lang="ts" generics="T">
	import { ganttLooks } from "#src/components/work-parts/looks.js";
	import WorkWell from "#src/components/work-parts/work-well.svelte";
	import type { Snippet } from "svelte";
	import { MediaQuery } from "svelte/reactivity";
	import { cn } from "#src/lib/utils.js";
	import LiveRegion from "#src/lib/live-region.svelte";
	import { focusAfterRender } from "#src/lib/focus.js";
	import { dayNumber, isoFromDay, todayIso } from "#src/work/dates.js";
	import GanttGrid from "#src/work/gantt/gantt-grid.svelte";
	import GanttGroupRow from "#src/work/gantt/gantt-group-row.svelte";
	import GanttHeader from "#src/work/gantt/gantt-header.svelte";
	import GanttTaskRow from "#src/work/gantt/gantt-task-row.svelte";
	import {
		buildArrows,
		buildDays,
		buildMonths,
		buildRows,
		dayX,
		rangeLabel,
		rangeOf,
		type Drag,
		type Layout,
		type Span,
	} from "#src/work/gantt/logic.js";
	import type { KanbanColumn as KanbanColumnDef } from "#src/work/kanban-types.js";
	import type { GanttChange, GanttLabelContext } from "#src/work/task-types.js";

	interface Props<T> {
		items: T[];
		getId: (item: T) => string;
		getTitle: (item: T) => string;
		/**
		 * ISO date, inclusive. Null or empty means undated: with an end date alone the task
		 * starts the same day, and with neither it has no bar of its own.
		 */
		getStart: (item: T) => string | null | undefined;
		/** ISO date, inclusive. See `getStart`. */
		getEnd: (item: T) => string | null | undefined;
		/**
		 * The parent task's id; a parent with no dates of its own draws the span of the
		 * children nested under it.
		 */
		getParent?: (item: T) => string | null | undefined;
		/** Draws a flag at the end date instead of a bar. Milestones are not draggable. */
		isMilestone?: (item: T) => boolean;
		/** Parent ids that start folded. */
		collapsed?: string[];
		/** Shown in place of a bar for an undated task. */
		noDatesLabel?: string;
		/** Shown in the one empty row of a chart with no tasks. */
		emptyLabel?: string;
		/** Any CSS color for the bar. Falls back to the group hue, then the primary color. */
		getHue?: (item: T) => string | undefined;
		/** 0 to 1. Fills the bar from the left. */
		getProgress?: (item: T) => number | undefined;
		/** Ids this task waits on. Draws an arrow from each one's end to this one's start. */
		getDependsOn?: (item: T) => string[] | undefined;
		/** Group rows under a header, in the order given. Same shape as board columns. */
		groups?: KanbanColumnDef[];
		getGroup?: (item: T) => string;
		/** Called after a bar is dragged, resized or nudged. Leave it out for a read-only chart. */
		onDatesChange?: (id: string, change: GanttChange) => void | Promise<void>;
		/** Called on a click or Enter that did not move the bar. */
		onSelect?: (id: string) => void;
		/** What a screen reader hears after a bar moves, by arrow key, pointer or touch, given its new dates. */
		movedLabel?: (dates: string) => string;
		/** The left column for a row. Defaults to the title. */
		renderLabel?: Snippet<[T, GanttLabelContext]>;
		/** First and last day shown. Default: the tasks' span, padded, starting on a Monday. */
		from?: string;
		to?: string;
		/** The day the today line marks. Defaults to the viewer's today. */
		today?: string;
		dayWidth?: number;
		/** Default 32, and 44 on a touch screen, like a list row. */
		rowHeight?: number;
		/** Width of the task column in px. It never takes more than 40% of a narrow screen. */
		labelWidth?: number;
		labelHeading?: string;
		/** What a screen reader calls the list of bars. */
		timelineLabel?: string;
		locale?: string;
		/** Drops the grey well and its white card, so the chart sits flat on a page that is already a panel. */
		flat?: boolean;
		class?: string;
	}

	let {
		items,
		getId,
		getTitle,
		getStart,
		getEnd,
		getParent,
		isMilestone,
		collapsed = [],
		noDatesLabel = "No dates",
		emptyLabel = "Nothing here yet",
		getHue,
		getProgress,
		getDependsOn,
		groups,
		getGroup,
		onDatesChange,
		onSelect,
		movedLabel = (dates) => `Now ${dates}`,
		renderLabel,
		from,
		to,
		today = todayIso(),
		dayWidth = 32,
		rowHeight: givenRowHeight,
		labelWidth = 240,
		labelHeading = "Task",
		timelineLabel = "Timeline",
		locale = "en-US",
		flat = false,
		class: className,
	}: Props<T> = $props();

	// Bars past this row enter together, so a long chart never waits on its stagger.
	const STAGGER_CAP = 10;
	// A bar narrower than this shows its title outside, to the right.
	const INLINE_TITLE_MIN = 72;
	const INDENT = 14;

	const touch = new MediaQuery("any-pointer: coarse");
	let rowHeight = $derived(givenRowHeight ?? (touch.current ? 44 : 32));

	let scroller = $state<HTMLDivElement>();
	let corner = $state<HTMLDivElement>();
	let drag = $state<Drag | null>(null);
	let hoveredId = $state<string | null>(null);
	let viewLeft = $state(0);
	let live: LiveRegion | undefined = $state();
	let scrolledToToday = false;
	// svelte-ignore state_referenced_locally
	let folded = $state(new Set(collapsed));

	let todayDay = $derived(dayNumber(today));
	let range = $derived(rangeOf(items, { getStart, getEnd }, todayDay, from, to));
	let dayCount = $derived(range.last - range.first + 1);
	let layout = $derived<Layout>({
		first: range.first,
		last: range.last,
		dayWidth,
		rowHeight,
		// Under 18px a day is too narrow for a gap either side of a bar.
		inset: dayWidth >= 18 ? 3 : 0,
		timelineWidth: dayCount * dayWidth,
		todayDay,
	});

	let days = $derived(buildDays(range.first, dayCount));
	let monthFormat = $derived(
		new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" }),
	);
	let dayFormat = $derived(
		new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", timeZone: "UTC" }),
	);
	let months = $derived(buildMonths(days, monthFormat));
	let rows = $derived(
		buildRows(items, { getId, getStart, getEnd, getParent, groups, getGroup, folded, drag }),
	);
	let arrows = $derived(getDependsOn ? buildArrows(rows, layout, getDependsOn) : []);
	let groupHue = $derived(new Map((groups ?? []).map((g) => [g.id, g.hue])));

	function toggle(id: string): void {
		const next = new Set(folded);
		if (next.has(id)) next.delete(id);
		else next.add(id);
		folded = next;
	}

	function hueOf(item: T): string {
		return (
			getHue?.(item) ??
			(getGroup ? groupHue.get(getGroup(item)) : undefined) ??
			"var(--color-primary)"
		);
	}

	function hover(id: string, on: boolean): void {
		if (on) hoveredId = id;
		else if (hoveredId === id) hoveredId = null;
	}

	function describe(span: Span): string {
		return rangeLabel(span, dayFormat);
	}

	// A chart sorted by date can reorder the moved bar, and a moved node loses focus.
	async function onMoved(id: string, span: Span): Promise<void> {
		void live?.announce(movedLabel(describe(span)));
		await focusAfterRender(scroller, `[data-bar="${CSS.escape(id)}"]`);
	}

	// Open on today, a third of the way in, so past work and what's next both show.
	$effect(() => {
		if (!scroller || scrolledToToday) return;
		scrolledToToday = true;
		const label = corner?.offsetWidth ?? 0;
		scroller.scrollLeft = Math.max(0, dayX(layout, todayDay) - (scroller.clientWidth - label) / 3);
	});

	/** Scroll the today line into view. */
	export function scrollToToday(): void {
		if (!scroller) return;
		const label = corner?.offsetWidth ?? 0;
		scroller.scrollTo({
			left: Math.max(0, dayX(layout, todayDay) - (scroller.clientWidth - label) / 3),
			behavior: "smooth",
		});
	}
</script>

{#if flat}
	{@render chart(cn("task-gantt flex-1 bg-card", className))}
{:else}
	<WorkWell
		class={cn(
			"task-gantt max-h-full w-full min-w-0 flex-initial overflow-hidden",
			ganttLooks.well,
			className,
		)}
	>
		<!-- The rows are opaque, so the scroller's focus ring sits on a layer above them. -->
		<div
			class="relative flex min-h-0 flex-col after:pointer-events-none after:absolute after:inset-0.75 after:z-30 after:rounded-xl has-[>[role=group]:focus-visible]:after:shadow-(--ring-focus)"
		>
			{@render chart("isolate")}
			<!-- The card's edge lies over the scroller, so its corners stay round wherever the rows are. -->
			<div class="pointer-events-none absolute inset-x-0 top-16 bottom-0" aria-hidden="true">
				<div class="absolute inset-0 overflow-hidden">
					<div class={cn("absolute inset-0", ganttLooks.corners)}></div>
				</div>
				<div class={cn("absolute inset-0", ganttLooks.frame)}></div>
			</div>
		</div>
	</WorkWell>
{/if}

{#snippet chart(rootClass: string)}
	<!-- WHY: a chart nobody edits holds nothing to focus, so the arrows need the scroller itself to reach later dates. -->
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div
		bind:this={scroller}
		role="group"
		tabindex="0"
		aria-label={timelineLabel}
		class={cn(
			"relative min-h-0 overflow-auto overscroll-x-contain outline-none focus-visible:shadow-none",
			flat && "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
			drag && "select-none",
			rootClass,
		)}
		onscroll={(e) => (viewLeft = e.currentTarget.scrollLeft)}
		style:--g-label="min({labelWidth}px, 40vw)"
		style:--g-day="{dayWidth}px"
		style:--g-row="{rowHeight}px"
	>
		<div
			class={cn("relative", !flat && "min-w-full")}
			style:width="calc(var(--g-label) + {layout.timelineWidth}px)"
		>
			<GanttHeader {layout} {days} {months} {labelHeading} {locale} {flat} bind:corner />

			<!-- One row tall at least, so a chart with no tasks still shows its card. -->
			<div class={cn("relative", !flat && "min-h-(--g-row) bg-card")}>
				<GanttGrid
					{layout}
					{days}
					{arrows}
					rowCount={rows.length}
					{hoveredId}
					draggingId={drag?.id ?? null}
					{flat}
				/>

				{#if rows.length === 0}
					<!-- Opaque, like a row's own label, so the weekends never show through the pinned column. -->
					<p
						class="sticky left-0 z-10 flex h-(--g-row) w-(--g-label) items-center border-r border-border bg-card px-3 text-xs text-muted-foreground"
					>
						<span class="truncate">{emptyLabel}</span>
					</p>
				{/if}

				<div role="list" aria-label={timelineLabel}>
					{#each rows as row, index (row.kind === "group" ? `g:${row.group.id}` : row.id)}
						{#if row.kind === "group"}
							<GanttGroupRow {row} {index} {layout} staggerCap={STAGGER_CAP} />
						{:else}
							<GanttTaskRow
								{row}
								{layout}
								title={getTitle(row.item)}
								hue={hueOf(row.item)}
								progress={Math.max(0, Math.min(1, getProgress?.(row.item) ?? 0))}
								milestone={isMilestone?.(row.item) ?? false}
								nested={!!getParent}
								indent={INDENT}
								staggerCap={STAGGER_CAP}
								inlineTitleMin={INLINE_TITLE_MIN}
								{noDatesLabel}
								hovered={hoveredId === row.id}
								{viewLeft}
								tipBelow={row.order === 0 && !groups}
								{drag}
								setDrag={(next) => (drag = next)}
								onHover={hover}
								onToggle={toggle}
								{onDatesChange}
								{onSelect}
								onMoved={(id, span) => void onMoved(id, span)}
								{renderLabel}
								{describe}
							/>
						{/if}
					{/each}
				</div>
			</div>
		</div>
		<LiveRegion bind:this={live} />
	</div>
{/snippet}
