<script lang="ts" generics="T, C extends KanbanColumnDef = KanbanColumnDef">
	import { tick, type Snippet } from "svelte";
	import LiveRegion from "#src/lib/live-region.svelte";
	import { focusAfterRender } from "#src/lib/focus.js";
	import { flip } from "svelte/animate";
	import { cubicOut } from "svelte/easing";
	import { durationMs } from "#src/lib/motion.js";
	import { liftDragImage } from "#src/work/kanban-drag.js";
	import { compareRows, moveToSlot, stepInColumn } from "#src/work/board-order.js";
	import { cn } from "#src/lib/utils.js";
	import { createKanbanDnd } from "#src/work/use-kanban-dnd.svelte.js";
	import { Button } from "#src/ui/button/index.js";
	import * as Collapsible from "#src/ui/collapsible/index.js";
	import FoldArrow from "#src/components/work-parts/fold-arrow.svelte";
	import GroupHead from "#src/components/work-parts/group-head.svelte";
	import WorkWell from "#src/components/work-parts/work-well.svelte";
	import { workLooks } from "#src/components/work-parts/looks.js";
	import type {
		KanbanColumn as KanbanColumnDef,
		KanbanMove,
		KanbanPlace,
		KanbanSortKey,
	} from "#src/work/kanban-types.js";
	import type { TaskListGroupContext, TaskListRowContext } from "#src/work/task-types.js";

	interface Props<T, C extends KanbanColumnDef> {
		/** The same shape as board columns, so one config feeds both views. */
		groups: C[];
		items: T[];
		getId: (item: T) => string;
		/** The group id a row belongs to. */
		getGroup: (item: T) => string;
		/**
		 * Nests a group under another by its id, e.g. a project under its client, so it folds with
		 * its parent. Return nothing for a top-level group.
		 */
		getParent?: (group: C) => string | null | undefined;
		/** Called on drop with what to persist. Same contract as the board. */
		onMove: (id: string, move: KanbanMove) => void | Promise<void>;
		renderRow: Snippet<[T, TaskListRowContext]>;
		/** Optional sticky header row above every group, e.g. column labels. */
		head?: Snippet;
		groupHeader?: Snippet<[C, TaskListGroupContext]>;
		/** Controls at the end of a group header, shown on hover, focus or a coarse pointer. */
		actions?: Snippet<[C, TaskListGroupContext]>;
		/** Rendered under a group's rows, e.g. an add-task row. Folds with the group. */
		groupFooter?: Snippet<[C, TaskListGroupContext]>;
		boardOrder?: (item: T) => string | null | undefined;
		/** Breaks a tie in manual order: two rows with the same key, or both without one. */
		manualTiebreak?: (a: T, b: T) => number;
		/**
		 * Rows drag and take Alt plus Up or Down, with Shift for one row. Turn it off for a list that only groups, where
		 * rows hold their own links and buttons.
		 */
		draggable?: boolean;
		/** The screen-reader name of a row. Defaults to the row's own text. */
		getLabel?: (item: T) => string;
		/** Read after a draggable row's name, as its description. Defaults to the keys that move it. */
		moveHint?: string;
		/** What a screen reader hears after a row moves, by keyboard, pointer or touch. */
		movedLabel?: (group: C, place: KanbanPlace) => string;
		/** Fires when a group is folded or unfolded, with every folded id. */
		onCollapsedChange?: (ids: string[]) => void;
		sortKeys?: KanbanSortKey<T>[];
		sortKey?: string;
		/** Groups can be folded from their header. Defaults to true. */
		collapsible?: boolean;
		/** Group ids that start folded. */
		collapsed?: string[];
		emptyLabel?: string;
		/** Shows a plus in each default group head that adds a row to that group. */
		onAdd?: (groupId: string) => void;
		/** The plus button's accessible name, followed by the group label. */
		addLabel?: string;
		isDroppable?: (groupId: string) => boolean;
		/** Drops the wells and cards, so the groups sit flat on the page with a line between them. */
		flat?: boolean;
		class?: string;
	}

	let {
		groups,
		items,
		getId,
		getGroup,
		getParent,
		onMove,
		renderRow,
		head,
		groupHeader,
		actions,
		groupFooter,
		boardOrder,
		manualTiebreak,
		draggable = true,
		getLabel,
		moveHint,
		movedLabel = (group, { position, total }) => `Moved to ${group.label}, ${position} of ${total}`,
		onCollapsedChange,
		sortKeys = [],
		sortKey = "manual",
		collapsible = true,
		collapsed = [],
		emptyLabel = "Nothing here yet",
		onAdd,
		addLabel = "Add a task",
		isDroppable,
		flat = false,
		class: className,
	}: Props<T, C> = $props();

	// Rows past this index enter together, so a long list never waits on its stagger.
	const STAGGER_CAP = 8;

	// Heads stack under each other as they stick, in rem: the column row, a well's head, a nested head.
	const HEAD_ROW = 2.25;
	const WELL_HEAD = 2.75;
	const SUB_HEAD = 2.5;

	/** Where a group's head sticks. A well's own head is set in CSS, so its edge can sit a pixel above. */
	function stickyTop(depth: number): string | undefined {
		if (depth === 0) return;
		const above = flat ? depth * SUB_HEAD : WELL_HEAD + (depth - 1) * SUB_HEAD;
		return `${(head ? HEAD_ROW : 0) + above}rem`;
	}

	/** A nested head steps in per level. In a well the card has already made the first step. */
	function headIndent(depth: number): string | undefined {
		if (depth === 0) return;
		return `${0.75 + (flat ? depth : depth - 1) * 1.25}rem`;
	}

	// svelte-ignore state_referenced_locally
	let folded = $state(new Set(collapsed));
	const uid = $props.id();
	const hintId = `${uid}-hint`;
	let listEl: HTMLDivElement | undefined = $state();
	let live: LiveRegion | undefined = $state();

	function sortedByGroup(groupId: string): T[] {
		const order = { sortKey, sortKeys, boardOrder, manualTiebreak };
		return items
			.filter((item) => getGroup(item) === groupId)
			.sort((a, b) => compareRows(a, b, order));
	}

	// A group nested under a missing parent is top-level, so no row is ever dropped from view.
	let groupIds = $derived(new Set(groups.map((g) => g.id)));
	let roots = $derived(
		groups.filter((g) => {
			const parent = getParent?.(g);
			return !parent || !groupIds.has(parent);
		}),
	);
	let childrenOf = $derived.by(() => {
		const map = new Map<string, C[]>();
		for (const g of groups) {
			const parent = getParent?.(g);
			if (!parent || !groupIds.has(parent)) continue;
			map.set(parent, [...(map.get(parent) ?? []), g]);
		}
		return map;
	});

	/** Rows in a group and in every group nested under it. */
	function countWithin(groupId: string): number {
		let n = sortedByGroup(groupId).length;
		for (const child of childrenOf.get(groupId) ?? []) n += countWithin(child.id);
		return n;
	}

	function canDrop(groupId: string): boolean {
		// A group that only holds other groups has no rows of its own to drop into.
		if (childrenOf.has(groupId)) return false;
		return isDroppable?.(groupId) ?? groups.find((g) => g.id === groupId)?.droppable ?? true;
	}

	function idAt(list: T[], index: number): string | null {
		const item = list[index];
		return item === undefined ? null : getId(item);
	}

	const dnd = createKanbanDnd<T>({
		items: () => items,
		getId: (item) => getId(item),
		getColumn: (item) => getGroup(item),
		getColumnItems: sortedByGroup,
		getSortKey: () => sortKey,
		get boardOrder() {
			return boardOrder;
		},
		onMove: (id, move) => void announceMove(id, move.columnId, onMove(id, move)),
		isDroppable: canDrop,
	});

	function setOpen(groupId: string, open: boolean): void {
		if (open !== folded.has(groupId)) return;
		const next = new Set(folded);
		if (open) next.delete(groupId);
		else next.add(groupId);
		folded = next;
		onCollapsedChange?.([...next]);
	}

	/** Unfolds a group and every group it sits in, so a row moved there can take focus. */
	function reveal(groupId: string): void {
		const next = new Set(folded);
		const seen = new Set<string>();
		let group = groups.find((g) => g.id === groupId);
		while (group && !seen.has(group.id)) {
			seen.add(group.id);
			next.delete(group.id);
			const parent = getParent?.(group);
			group = parent ? groups.find((g) => g.id === parent) : undefined;
		}
		if (next.size === folded.size) return;
		folded = next;
		onCollapsedChange?.([...next]);
	}

	// Only a list with its own order can put a row one slot up or down.
	let ordered = $derived(sortKey === "manual" && !!boardOrder);
	let hint = $derived(
		moveHint ??
			`Press Alt plus Up or Down arrow to move between groups.${ordered ? " Add Shift to move one row." : ""}`,
	);

	/** Reads out where a row landed once it's saved. A move the caller refused says nothing. */
	async function announceMove(
		id: string,
		groupId: string,
		done: void | Promise<void>,
	): Promise<void> {
		await done;
		await tick();
		const group = groups.find((entry) => entry.id === groupId);
		const rows = sortedByGroup(groupId);
		const position = rows.findIndex((item) => getId(item) === id) + 1;
		if (!group || position === 0) return;
		void live?.announce(movedLabel(group, { position, total: rows.length }));
	}

	/**
	 * Alt + ArrowUp/Down sends the focused row to the end of the group above or below. With Shift
	 * it moves one slot in its own group.
	 */
	async function onRowKeyDown(e: KeyboardEvent, id: string): Promise<void> {
		const target = moveRow(e, id);
		if (!target) return;
		await announceMove(id, target.group.id, target.done);
		reveal(target.group.id);
		await focusAfterRender(listEl, `[data-task-row="${CSS.escape(id)}"]`);
	}

	function moveRow(
		e: KeyboardEvent,
		id: string,
	): { group: C; done: void | Promise<void> } | undefined {
		if (!e.altKey || (e.key !== "ArrowUp" && e.key !== "ArrowDown")) return;
		const item = items.find((entry) => getId(entry) === id);
		if (!item) return;
		const current = getGroup(item);
		const at = groups.findIndex((g) => g.id === current);
		if (at === -1) return;
		const dir = e.key === "ArrowDown" ? 1 : -1;
		if (e.shiftKey) {
			if (!ordered || !boardOrder || !canDrop(current)) return;
			e.preventDefault();
			const move = stepInColumn(sortedByGroup(current), id, dir, current, getId, boardOrder);
			return move && { group: groups[at], done: onMove(id, move) };
		}
		for (let i = at + dir; i >= 0 && i < groups.length; i += dir) {
			const target = groups[i];
			if (!canDrop(target.id)) continue;
			e.preventDefault();
			if (sortKey !== "manual") return { group: target, done: onMove(id, { columnId: target.id }) };
			const rows = sortedByGroup(target.id).filter((entry) => getId(entry) !== id);
			const move = moveToSlot(rows, rows.length, target.id, getId, boardOrder);
			return { group: target, done: onMove(id, move) };
		}
	}
</script>

{#snippet rowList(group: C, rows: T[], context: TaskListGroupContext)}
	<div
		role="list"
		aria-label={group.label}
		class={["flex flex-col pb-1.5", { "pt-1.5": !flat && context.depth === 0 }]}
	>
		{#each rows as item, index (getId(item))}
			{const id = $derived(getId(item))}
			{const rowId = $derived(`${uid}-row-${encodeURIComponent(id)}`)}
			{const dropBefore = $derived(
				dnd.showIndicatorBefore(group.id, id) &&
					!dnd.isDragSource(id) &&
					idAt(rows, index - 1) !== dnd.draggedId,
			)}
			<!-- WHY: a row is a list item that takes focus for the Alt+arrow move; making it a button would hide the list from screen readers. -->
			<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
			<div
				role="listitem"
				tabindex={draggable ? 0 : undefined}
				id={rowId}
				data-task-row={id}
				aria-label={getLabel?.(item)}
				aria-labelledby={draggable && !getLabel ? rowId : undefined}
				aria-describedby={draggable ? hintId : undefined}
				aria-keyshortcuts={
					draggable
						? `Alt+ArrowUp Alt+ArrowDown${ordered ? " Alt+Shift+ArrowUp Alt+Shift+ArrowDown" : ""}`
						: undefined
				}
				draggable={draggable ? "true" : undefined}
				animate:flip={{ duration: () => durationMs("fast"), easing: cubicOut }}
				ondragstart={
					draggable
						? (e) => {
								liftDragImage(e);
								dnd.onDragStart(e, id);
							}
						: undefined
				}
				ondragend={draggable ? () => dnd.resetDrag() : undefined}
				ondragover={
					draggable ? (e) => dnd.onItemDragOver(e, group.id, id, idAt(rows, index + 1)) : undefined
				}
				onkeydown={draggable ? (e) => void onRowKeyDown(e, id) : undefined}
				style:--tl-i={Math.min(index, STAGGER_CAP)}
				class={cn(
					"tl-row relative mx-1.5 focus-visible:shadow-(--ring-focus)",
					workLooks.row,
					workLooks.rowHeight,
					!flat && "tl-row-ruled",
					draggable && "cursor-grab active:cursor-grabbing",
					dropBefore && "tl-drop-before",
					dnd.isDragSource(id) && "opacity-40",
				)}
			>
				{@render renderRow(item, { groupId: group.id, index })}
			</div>
		{/each}

		{#if
			(flat || rows.length > 0) &&
			dnd.showIndicatorEnd(group.id) &&
			idAt(rows, rows.length - 1) !== dnd.draggedId
		}
			<div class="tl-drop-end relative mx-1.5 h-2" aria-hidden="true"></div>
		{/if}

		{#if groupFooter && (flat || context.depth > 0)}
			{@render groupFooter(group, context)}
		{/if}

		{#if rows.length === 0 && !context.hasChildren && !(flat && context.active)}
			<p class={cn(workLooks.rowHole, "mx-1.5 px-3 py-3 text-xs text-muted-foreground")}>
				<span class={{ invisible: context.active }}>{emptyLabel}</span>
			</p>
		{/if}
	</div>
{/snippet}

<!-- What a well holds under its head: one white card of rows, or a hole when there are none. -->
{#snippet wellBody(group: C, rows: T[], children: C[], context: TaskListGroupContext)}
	<div class="flex flex-col gap-1.5 px-1.5 pb-1.5">
		{#if rows.length > 0 || children.length > 0}
			<!-- clip, not hidden: a hidden box would be the scroller the nested heads stick to. -->
			<div class={cn("overflow-clip", workLooks.panel)}>
				{#if rows.length > 0}
					{@render rowList(group, rows, context)}
				{/if}
				{#each children as sub (sub.id)}
					{@render section(sub, context.depth + 1)}
				{/each}
			</div>
		{:else}
			<!-- The hole keeps its height while a row is held over it, so the well doesn't jump. -->
			<p class={cn(workLooks.hole, "px-3.5 py-3 text-xs text-muted-foreground")}>
				<span class={{ invisible: context.active }}>{emptyLabel}</span>
			</p>
		{/if}
		{#if groupFooter}
			{@render groupFooter(group, context)}
		{/if}
	</div>
{/snippet}

{#snippet groupParts(group: C, rows: T[], children: C[], context: TaskListGroupContext)}
	{const { open, depth, count } = $derived(context)}
	{const inWell = $derived(!flat && depth === 0)}
	<!-- Opaque, no backdrop blur: rows pass under it, and a blurred bar paints square over round corners. -->
	<div
		class={cn(
			"hover-row sticky flex items-center gap-2 px-3",
			inWell ? "tl-well-head z-10 h-11 rounded-t-[inherit]" : "h-10",
			// In high contrast a frame is a line, and the opaque head leaves it a pixel to show.
			flat && "z-10 bg-card forced-colors:mx-px forced-colors:mt-px",
			flat && depth === 0 && (head ? "top-9" : "top-0"),
			!flat && depth > 0 && "tl-sub-head z-5",
		)}
		style:--tl-head-top={inWell && head ? `${HEAD_ROW}rem` : undefined}
		style:top={stickyTop(depth)}
		style:padding-inline-start={headIndent(depth)}
	>
		{#if collapsible}
			<Collapsible.Trigger>
				{#snippet child({ props })}
					<Button
						{...props}
						variant="ghost"
						size="sm"
						icon
						aria-label="{open ? 'Fold' : 'Unfold'} {group.label}"
						class={cn("-ml-1.5 text-muted-foreground", !flat && "-me-1", workLooks.foldButton)}
					>
						<FoldArrow {open} />
					</Button>
				{/snippet}
			</Collapsible.Trigger>
		{/if}
		{#if groupHeader}
			{@render groupHeader(group, context)}
		{:else}
			<GroupHead
				label={group.label}
				hue={group.hue ?? "var(--color-primary)"}
				{count}
				onAdd={onAdd ? () => onAdd(group.id) : undefined}
				{addLabel}
			/>
		{/if}
		{#if actions}
			<div class="tl-actions row-action ms-auto flex shrink-0 items-center gap-1">
				{@render actions(group, context)}
			</div>
		{/if}
		{#if inWell && (rows.length > 0 || children.length > 0)}
			<!-- The card's top edge, redrawn under the head so the card stays round as it scrolls beneath. -->
			<span
				class={["tl-card-edge", workLooks.cardEdge, { "tl-card-edge-open": open }]}
				aria-hidden="true"
			></span>
		{/if}
	</div>

	<!-- inert: a folded group's rows leave the Tab order and the accessibility tree. -->
	<Collapsible.Content forceMount>
		{#snippet child({ props })}
			<div {...props} class={["tl-fold", { "tl-fold-open": open }]}>
				<!-- On the inner box: beside the spread Svelte writes inert as an attribute, and
				     clearing it leaves the rows inert in the unit tests' DOM. -->
				<div class="tl-fold-inner" inert={!open}>
					{#if inWell}
						{@render wellBody(group, rows, children, context)}
					{:else}
						{#if flat || rows.length > 0 || children.length === 0}
							{@render rowList(group, rows, context)}
						{/if}
						{#each children as sub (sub.id)}
							{@render section(sub, depth + 1)}
						{/each}
					{/if}
				</div>
			</div>
		{/snippet}
	</Collapsible.Content>
{/snippet}

{#snippet section(group: C, depth: number)}
	{const rows = $derived(sortedByGroup(group.id))}
	{const children = $derived(childrenOf.get(group.id) ?? [])}
	{const count = $derived(countWithin(group.id))}
	{const active = $derived(dnd.dragOver?.columnId === group.id)}
	{const open = $derived(!folded.has(group.id))}
	{const hue = $derived(group.hue ?? "var(--color-primary)")}
	{const context = $derived({ count, active, open, depth, hasChildren: children.length > 0 })}
	{const inWell = $derived(!flat && depth === 0)}
	<Collapsible.Root bind:open={() => open, (next) => setOpen(group.id, next)}>
		{#snippet child({ props })}
			<section
				{...props}
				aria-label={group.ariaLabel ?? group.label}
				class={[
					cn(
						"group/tl",
						inWell && "shrink-0",
						!inWell && "tl-group",
						// of-type, since the live region and the hint sit after the last group.
						flat && depth === 0 && "border-b border-border last-of-type:border-b-0",
						flat && depth > 0 && "border-t border-border/60",
						!flat && depth > 0 && "tl-band border-t border-border first:border-t-0",
					),
					{ "tl-group-active": active && !inWell },
				]}
				style:--tl-hue={hue}
				ondragover={children.length ? undefined : (e) => dnd.onColumnDragOver(e, group.id)}
				ondragleave={children.length ? undefined : dnd.onDragLeave}
				ondrop={children.length ? undefined : (e) => dnd.onDrop(e, group.id)}
			>
				{#if inWell}
					<WorkWell scrolls={false} {hue} {active}>
						{@render groupParts(group, rows, children, context)}
					</WorkWell>
				{:else}
					{@render groupParts(group, rows, children, context)}
				{/if}
			</section>
		{/snippet}
	</Collapsible.Root>
{/snippet}

<!-- The list ends where its rows end, and scrolls once its parent runs out of height. The scroller
     takes the wells' own corners, so a head stuck to its top is still round. -->
<div
	bind:this={listEl}
	class={cn(
		"task-list flex min-h-0 w-full flex-col overflow-y-auto",
		flat ? "flex-1 bg-card" : cn("flex-initial gap-2", workLooks.wellScroller),
		className,
	)}
>
	{#if head}
		<div
			class={cn(
				"sticky top-0 z-20 flex h-9 shrink-0 items-center bg-card text-xs font-medium text-muted-foreground",
				// Its labels line up with the rows, which sit a well's padding further in.
				flat ? "border-b border-border" : "tl-columns -mb-2 px-1.5",
			)}
		>
			{@render head()}
		</div>
	{/if}

	{#each roots as group (group.id)}
		{@render section(group, 0)}
	{/each}

	<LiveRegion bind:this={live} />
	{#if draggable}
		<p id={hintId} hidden>{hint}</p>
	{/if}
</div>

<style>
	@layer theme, base, components, utilities;

	@layer components {
		.tl-group {
			transition: background-color var(--duration-quick) var(--ease-smooth-out);
		}

		.tl-group-active {
			background: color-mix(in oklab, var(--tl-hue) 6%, transparent);
		}

		/* A nested group is a band of the card, so its head takes the band's fill, tint included. */
		.tl-sub-head {
			background: inherit;
		}

		.tl-band {
			background: var(--color-card);
		}

		.tl-band.tl-group-active {
			background: color-mix(in oklab, var(--tl-hue) 6%, var(--color-card));
		}

		/* The head paints the well's own fill, so a held row tints both as one. Its clear 1px border
		   leaves the well's edge visible around it, and it sticks that pixel higher to hide the gap. */
		.tl-well-head {
			top: calc(var(--tl-head-top, 0rem) - 1px);
			border: 1px solid transparent;
			border-bottom: 0;
			background: inherit;
			background-clip: padding-box;
		}

		/* The corners a sticky bar leaves: its own fill everywhere but inside the rounded top of the
		   box beneath, so rows and heads scroll under a round edge and never a square one. */
		.tl-well-head::before,
		.tl-columns::after {
			content: "";
			position: absolute;
			top: 100%;
			inset-inline: 0;
			height: var(--tl-corner);
			background: inherit;
			pointer-events: none;
			mask:
				radial-gradient(
						circle at 100% 100%,
						transparent calc(var(--tl-corner) - 0.5px),
						black calc(var(--tl-corner) + 0.5px)
					)
					left / calc(var(--tl-corner) + var(--tl-inset)) 100% no-repeat,
				radial-gradient(
						circle at 0 100%,
						transparent calc(var(--tl-corner) - 0.5px),
						black calc(var(--tl-corner) + 0.5px)
					)
					right / calc(var(--tl-corner) + var(--tl-inset)) 100% no-repeat;
		}

		.tl-well-head::before {
			--tl-corner: var(--radius-xl);
			--tl-inset: calc(0.375rem - 1px);
		}

		.tl-columns::after {
			--tl-corner: var(--radius-2xl);
			--tl-inset: 0px;
		}

		.tl-card-edge {
			position: absolute;
			top: 100%;
			inset-inline: calc(0.375rem - 1px);
			height: var(--radius-xl);
			clip-path: inset(-1px -0.375rem 0);
			opacity: 0;
			pointer-events: none;
			transition: opacity var(--duration-quick) var(--ease-smooth-out);
		}

		.tl-card-edge-open {
			opacity: 1;
		}

		/* A 0fr to 1fr track folds to any height. Padding lives inside, or 0fr never fully closes. */
		.tl-fold {
			display: grid;
			grid-template-rows: 0fr;
			opacity: 0;
			transition:
				grid-template-rows var(--duration-fast) var(--ease-smooth-out),
				opacity var(--duration-quick) var(--ease-smooth-out);
		}

		.tl-fold-open {
			grid-template-rows: 1fr;
			opacity: 1;
		}

		/* clip, not hidden: a hidden box is a scroller, so a nested head stuck to it and sat on the
		   group's first row. */
		.tl-fold-inner {
			min-height: 0;
			overflow: clip;
		}

		.tl-row {
			animation: tl-row-in var(--duration-slow) var(--ease-smooth-out) backwards;
			animation-delay: calc(var(--tl-i, 0) * var(--duration-stagger));
			transition: background-color var(--duration-quick) var(--ease-smooth-out);
		}

		/* A hairline between rows, drawn in the fill so it adds no height and stops at the row's corners. */
		.tl-row-ruled + .tl-row-ruled {
			--tl-rule: color-mix(in oklab, var(--color-border) 60%, transparent);
			background-image: linear-gradient(var(--tl-rule), var(--tl-rule));
			background-size: 100% 1px;
			background-repeat: no-repeat;
		}

		@media (hover: hover) and (pointer: fine) {
			.tl-row:hover {
				background-color: color-mix(in oklab, var(--color-foreground) 4%, transparent);
			}
		}

		/* The drop line: a hairline in the group's hue with a dot where it starts. */
		.tl-drop-before::before,
		.tl-drop-end::before {
			content: "";
			position: absolute;
			left: 0.5rem;
			right: 0.5rem;
			height: 2px;
			background: var(--tl-hue);
			animation: tl-line-in var(--duration-quick) var(--ease-smooth-out) both;
		}

		/* A ring where the line starts, so the drop point reads at a glance. */
		.tl-drop-before::after,
		.tl-drop-end::after {
			content: "";
			position: absolute;
			left: 0.25rem;
			width: 8px;
			height: 8px;
			/* A ring drawn as a gradient, so the line needs no radius or border of its own. */
			background: radial-gradient(
				circle closest-side,
				var(--color-card) calc(50% - 0.5px),
				var(--tl-hue) 50%,
				var(--tl-hue) calc(100% - 0.5px),
				transparent 100%
			);
			animation: tl-line-in var(--duration-quick) var(--ease-smooth-out) both;
		}

		.tl-drop-before::before {
			top: -1px;
		}

		.tl-drop-before::after {
			top: -4px;
		}

		.tl-drop-end::before {
			top: 0;
		}

		.tl-drop-end::after {
			top: -3px;
		}

		/* High contrast drops fills and shadows. The card draws its own line there, so the edge goes. */
		@media (forced-colors: active) {
			.tl-card-edge,
			.tl-well-head::before {
				display: none;
			}

			/* Folded, the well ends with its head, which would cover the line below. */
			.tl-well-head {
				margin-bottom: 1px;
			}

			/* A nested head covers what's under it, so it leaves the card's line a pixel to show. */
			.tl-sub-head {
				margin: 1px 1px 0;
			}

			.tl-drop-before::before,
			.tl-drop-end::before {
				forced-color-adjust: none;
				background: Highlight;
			}
		}

		@media (prefers-reduced-motion: reduce) {
			.tl-row,
			.tl-drop-before::before,
			.tl-drop-end::before,
			.tl-drop-before::after,
			.tl-drop-end::after {
				animation: none;
			}
			.tl-fold,
			.tl-card-edge {
				transition: none;
			}
		}
	}

	@keyframes tl-row-in {
		from {
			opacity: 0;
			transform: translateY(var(--distance-micro));
			filter: blur(var(--blur-small));
		}
	}

	@keyframes tl-line-in {
		from {
			opacity: 0;
			transform: scaleX(0.6);
		}
	}
</style>
