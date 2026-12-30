<script lang="ts">
	import { ganttLooks } from "#src/components/work-parts/looks.js";
	import { cn } from "#src/lib/utils.js";
	import { isoFromDay } from "#src/work/dates.js";
	import type { GanttChange } from "#src/work/task-types.js";
	import { barWidth, dayX, type Drag, type Layout, type Span } from "#src/work/gantt/logic.js";
	import "#src/work/gantt/gantt.css";

	interface Props {
		id: string;
		title: string;
		/** The task's own dates, with a live drag applied. */
		span: Span;
		hue: string;
		progress: number;
		order: number;
		layout: Layout;
		staggerCap: number;
		/** A bar narrower than this shows its title outside, to the right. */
		inlineTitleMin: number;
		/** The first row has no room above it, so its drag tip opens below. */
		tipBelow: boolean;
		/** Where the timeline's visible part starts, in px. A bar left of it runs under the label column. */
		viewLeft: number;
		drag: Drag | null;
		setDrag: (drag: Drag | null) => void;
		onHover: (id: string, on: boolean) => void;
		onDatesChange?: (id: string, change: GanttChange) => void | Promise<void>;
		onSelect?: (id: string) => void;
		/** After a drag or an arrow key's change is saved, with the bar's new dates. */
		onMoved?: (id: string, span: Span) => void;
		describe: (span: Span) => string;
	}

	let {
		id,
		title,
		span,
		hue,
		progress,
		order,
		layout,
		staggerCap,
		inlineTitleMin,
		tipBelow,
		viewLeft,
		drag,
		setDrag,
		onHover,
		onDatesChange,
		onSelect,
		onMoved,
		describe,
	}: Props = $props();

	let editable = $derived(!!onDatesChange);
	// A bar that neither moves nor opens is a picture of the dates, so it takes no focus.
	let pressable = $derived(editable || !!onSelect);
	/** The click that ends a drag isn't a pick. */
	let justMoved = false;
	let dragging = $derived(drag?.id === id);
	let width = $derived(barWidth(span, layout));
	let left = $derived(dayX(layout, span.start) + layout.inset);
	// The part of the bar the label column doesn't cover. The title fits itself to that part.
	let shown = $derived(width - Math.max(0, viewLeft - left));
	let inlineTitle = $derived(shown >= inlineTitleMin);

	function onPointerDown(e: PointerEvent, mode: Drag["mode"]): void {
		justMoved = false;
		if (!editable || e.button !== 0) return;
		e.stopPropagation();
		(e.currentTarget as HTMLElement)
			.closest<HTMLElement>("[data-bar]")
			?.setPointerCapture(e.pointerId);
		setDrag({ id, mode, originX: e.clientX, dx: 0 });
	}

	function onPointerMove(e: PointerEvent): void {
		if (!drag) return;
		const dx = Math.round((e.clientX - drag.originX) / layout.dayWidth);
		if (dx !== drag.dx) setDrag({ ...drag, dx });
	}

	async function onPointerUp(): Promise<void> {
		if (!drag || drag.id !== id) return;
		justMoved = drag.dx !== 0;
		const next = { ...span };
		setDrag(null);
		if (!justMoved) return;
		await onDatesChange?.(id, { start: isoFromDay(next.start), end: isoFromDay(next.end) });
		onMoved?.(id, next);
	}

	function onClick(): void {
		if (!justMoved) onSelect?.(id);
		justMoved = false;
	}

	/** Arrow keys move a bar a day. Shift plus an arrow moves its end, so the task grows or shrinks. */
	async function onKeyDown(e: KeyboardEvent): Promise<void> {
		if (e.key === "Enter" || e.key === " ") {
			e.preventDefault();
			onSelect?.(id);
			return;
		}
		if (!editable || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
		e.preventDefault();
		const step = e.key === "ArrowRight" ? 1 : -1;
		const next = e.shiftKey
			? { start: span.start, end: Math.max(span.start, span.end + step) }
			: { start: span.start + step, end: span.end + step };
		if (next.start === span.start && next.end === span.end) return;
		await onDatesChange?.(id, { start: isoFromDay(next.start), end: isoFromDay(next.end) });
		onMoved?.(id, next);
	}
</script>

<!-- The tab stop comes with the button role, and an image gets neither. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
	data-bar={id}
	role={pressable ? "button" : "img"}
	tabindex={pressable ? 0 : undefined}
	aria-roledescription={pressable ? "task bar" : undefined}
	aria-label="{title}, {describe(span)}.{editable
		? ' Arrow keys move it a day, Shift plus arrow keys change its end.'
		: ''}"
	class={cn(
		"g-bar g-enter g-hit absolute top-1/2 flex -translate-y-1/2 items-center focus-visible:shadow-(--ring-focus)",
		ganttLooks.bar,
		editable ? "g-bar-editable cursor-grab" : onSelect && "cursor-pointer",
		dragging && "g-bar-dragging cursor-grabbing",
	)}
	style:--g-hue={hue}
	style:--g-i={Math.min(order, staggerCap)}
	style:left="{left}px"
	style:width="{width}px"
	style:height="{Math.max(24, layout.rowHeight - 14)}px"
	onpointerdown={(e) => onPointerDown(e, "move")}
	onpointermove={onPointerMove}
	onpointerup={() => void onPointerUp()}
	onpointercancel={() => setDrag(null)}
	onclick={onClick}
	onpointerenter={() => onHover(id, true)}
	onpointerleave={() => onHover(id, false)}
	onkeydown={(e) => void onKeyDown(e)}
>
	{#if progress > 0}
		<span
			class="g-progress absolute inset-0"
			style:--g-progress={progress}
			aria-hidden="true"
		></span>
	{/if}
	{#if inlineTitle}
		<!-- Sticky holds the title at the label column's edge, and the cap leaves it room to slide. -->
		<span
			class="sticky left-(--g-label) truncate px-2.5 text-xs font-medium text-foreground"
			style:max-width={shown < width ? `${shown}px` : undefined}
		>
			{title}
		</span>
	{/if}
	{#if editable}
		<span
			class="g-handle left-0"
			aria-hidden="true"
			onpointerdown={(e) => onPointerDown(e, "start")}
		></span>
		<span
			class="g-handle right-0"
			aria-hidden="true"
			onpointerdown={(e) => onPointerDown(e, "end")}
		></span>
	{/if}
	{#if dragging && drag && drag.dx !== 0}
		<span
			class={cn(
				"g-tip pointer-events-none absolute left-0 z-20",
				ganttLooks.tip,
				tipBelow ? "top-full mt-1.5" : "bottom-full mb-1.5",
			)}
		>
			{describe(span)}
		</span>
	{/if}
</div>
{#if !inlineTitle}
	<span
		class={cn(
			"pointer-events-none absolute top-1/2 -translate-y-1/2 truncate",
			ganttLooks.outsideLabel,
		)}
		style:left="{dayX(layout, span.end + 1) + 16}px"
		style:max-width="200px"
	>
		{title}
	</span>
{/if}

<style>
	@layer theme, base, components, utilities;

	@layer components {
		.g-bar {
			background: color-mix(in oklab, var(--g-hue) 16%, var(--color-card, white));
			box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--g-hue) 34%, transparent);
			/* Snapping to whole days reads as a glide, not a jump. */
			transition:
				left var(--duration-quick) var(--ease-smooth-out),
				width var(--duration-quick) var(--ease-smooth-out),
				box-shadow var(--duration-quick) var(--ease-smooth-out);
		}

		/* A finger drags the bar sideways. A bar that doesn't move leaves the swipe to the chart. */
		.g-bar-editable {
			touch-action: pan-y;
		}

		@media (hover: hover) and (pointer: fine) {
			.g-bar:hover {
				box-shadow:
					inset 0 0 0 1px color-mix(in oklab, var(--g-hue) 55%, transparent),
					0 1px 2px rgb(0 0 0 / 0.06),
					0 4px 12px color-mix(in oklab, var(--g-hue) 18%, transparent);
			}
		}

		.g-bar-dragging {
			box-shadow:
				inset 0 0 0 1px color-mix(in oklab, var(--g-hue) 55%, transparent),
				0 1px 2px rgb(0 0 0 / 0.06),
				0 4px 12px color-mix(in oklab, var(--g-hue) 18%, transparent);
		}

		.g-bar-dragging {
			z-index: 15;
		}

		.g-progress {
			background: color-mix(in oklab, var(--g-hue) 32%, var(--color-card, white));
			/* Clipped, never scaled: a scaled fill ends square, or with its corners squashed. */
			clip-path: inset(0 calc((1 - var(--g-progress)) * 100%) 0 0 round var(--radius-lg));
			transition: clip-path var(--duration-fast) var(--ease-smooth-out);
		}

		/* Resize grips: a wide invisible hit area, a slim pill that shows on hover. */
		.g-handle {
			position: absolute;
			top: 0;
			bottom: 0;
			width: 12px;
			cursor: ew-resize;
			touch-action: none;
		}

		.g-handle::after {
			content: "";
			position: absolute;
			top: 25%;
			bottom: 25%;
			left: 50%;
			width: 3px;
			translate: -50% 0;
			background: color-mix(in oklab, var(--g-hue) 70%, var(--color-foreground));
			opacity: 0;
			transition: opacity var(--duration-quick) var(--ease-smooth-out);
		}

		@media (hover: hover) and (pointer: fine) {
			.g-bar:hover .g-handle::after {
				opacity: 0.6;
			}
		}

		.g-bar:focus-visible .g-handle::after,
		.g-bar-dragging .g-handle::after {
			opacity: 0.6;
		}

		.g-tip {
			animation: g-tip-in var(--duration-quick) var(--ease-smooth-out) both;
		}

		/* High contrast drops fills and shadows: the bar gets a line, and its progress a rule below. */
		@media (forced-colors: active) {
			.g-bar,
			.g-tip {
				border: 1px solid;
			}

			.g-progress {
				border-bottom: 4px solid Highlight;
			}
		}

		@media (prefers-reduced-motion: reduce) {
			.g-tip {
				animation: none;
			}
			.g-bar,
			.g-progress {
				transition: none;
			}
		}
	}

	@keyframes g-tip-in {
		from {
			opacity: 0;
			translate: 0 var(--distance-micro);
		}
	}
</style>
