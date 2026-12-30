<script lang="ts" generics="T, C extends KanbanColumnDef = KanbanColumnDef">
	import { tick, type Snippet } from "svelte";
	import type { TransitionConfig } from "svelte/transition";
	import LiveRegion from "#src/lib/live-region.svelte";
	import { focusAfterRender } from "#src/lib/focus.js";
	import KanbanColumn from "#src/work/kanban-column.svelte";
	import KanbanColumnHead from "#src/work/kanban-column-head.svelte";
	import KanbanFoldChevron from "#src/work/kanban-fold-chevron.svelte";
	import KanbanHiddenRail from "#src/work/kanban-hidden-rail.svelte";
	import { liftDragImage } from "#src/work/kanban-drag.js";
	import { cn } from "#src/lib/utils.js";
	import {
		createKanbanBoardState,
		type KanbanColumnView,
	} from "#src/work/kanban-board-state.svelte.js";
	import { Button } from "#src/ui/button/index.js";
	import * as Collapsible from "#src/ui/collapsible/index.js";
	import { workLooks } from "#src/components/work-parts/looks.js";
	import type {
		KanbanCardContext,
		KanbanColumn as KanbanColumnDef,
		KanbanColumnContext,
		KanbanMove,
		KanbanPlace,
		KanbanSortKey,
	} from "#src/work/kanban-types.js";

	interface Props<T, C extends KanbanColumnDef> {
		/** Plain column defs, or your own type that extends one. Snippets get it back as you passed it. */
		columns: C[];
		items: T[];
		/** The stable id of a card. Used for keys, drag payloads and move events. */
		getId: (item: T) => string;
		/** The column id a card belongs to. */
		getColumn: (item: T) => string;
		/** Called on drop with what to persist. Awaited, so the caller can save. */
		onMove: (id: string, move: KanbanMove) => void | Promise<void>;
		renderCard: Snippet<[T, KanbanCardContext]>;
		/** Reads a card's manual order key. Required for `sortKey="manual"` ordering. */
		boardOrder?: (item: T) => string | null | undefined;
		/** Breaks a tie in manual order: two cards with the same key, or both without one. */
		manualTiebreak?: (a: T, b: T) => number;
		/** Extra named sorts, e.g. by title or owner. `manual` is always available. */
		sortKeys?: KanbanSortKey<T>[];
		/** The active sort. `"manual"` (default) orders by `boardOrder`, else by the order of `items`. */
		sortKey?: string;
		/** Optional column header. Defaults to the label plus a count. */
		columnHeader?: Snippet<[C, KanbanColumnContext]>;
		/** Rendered under a column's cards, e.g. a "Show all 12" or an add button. */
		columnFooter?: Snippet<[C, KanbanColumnContext]>;
		/**
		 * Wraps a column for a context menu or tooltip: render `column` once and spread the
		 * `props` it hands you, so the trigger lands on the column.
		 */
		wrapColumn?: Snippet<[C, Snippet<[Record<string, unknown>]>]>;
		/** Enter or Space on a focused card. Leave out when the card holds its own links and buttons. */
		onSelect?: (id: string) => void;
		/** The screen-reader name of a card. Defaults to the card's own text. */
		getLabel?: (item: T) => string;
		/** Read after a card's name, as its description. Defaults to the keys that move it. */
		moveHint?: string;
		emptyLabel?: string;
		/** Shows a plus in each default column head that adds a card to that column. */
		onAdd?: (columnId: string) => void;
		/** The plus button's accessible name, followed by the column label. */
		addLabel?: string;
		/**
		 * Cards a column shows before the rest fold behind "Show N more": a number for every
		 * column, or per column (undefined for no cap). `Infinity` turns the fold off.
		 */
		limit?: number | ((columnId: string) => number | undefined);
		/** The fold's open button, given how many cards it holds. */
		moreLabel?: (hidden: number) => string;
		/** The fold's close button. */
		lessLabel?: string;
		/** The header caret's open and close names, followed by the column label. */
		expandColumnLabel?: string;
		collapseColumnLabel?: string;
		/**
		 * Column ids the header caret opened. Pass one array to every board in a stack of
		 * swimlanes, so the caret opens that column in each. "Show N more" stays per board.
		 */
		expanded?: string[];
		onExpandedChange?: (ids: string[]) => void;
		/** Column ids folded into the rail on the right. Controlled; leave out to let the board remember. */
		hidden?: string[];
		onHiddenChange?: (ids: string[]) => void;
		/** Heading over the rail of hidden columns. */
		hiddenLabel?: string;
		/** The rail's button that brings every hidden column back. */
		showAllLabel?: string;
		/** Content of one entry in the hidden rail. Defaults to the label and a count. */
		hiddenItem?: Snippet<[C, { count: number; active: boolean }]>;
		/** Columns where a drop past the last card lands on top instead, for a list you cut short yourself. */
		dropAtTop?: (columnId: string) => boolean;
		/**
		 * Override per-column drop targets. Defaults to each column's `droppable`
		 * flag (true when unset). A column it returns false for never calls
		 * preventDefault, so it is not a drop target.
		 */
		isDroppable?: (columnId: string) => boolean;
		/** What a screen reader hears after a card moves, by keyboard, pointer or touch. */
		movedLabel?: (column: C, place: KanbanPlace) => string;
		class?: string;
	}

	let {
		columns,
		items,
		getId,
		getColumn,
		onMove,
		renderCard,
		boardOrder,
		manualTiebreak,
		sortKeys = [],
		sortKey = "manual",
		columnHeader,
		columnFooter,
		wrapColumn,
		getLabel,
		moveHint,
		onSelect,
		emptyLabel = "Nothing here yet",
		onAdd,
		addLabel = "Add a card",
		limit = 5,
		moreLabel = (hidden) => `Show ${hidden} more`,
		lessLabel = "Show less",
		expandColumnLabel = "Show every card in",
		collapseColumnLabel = "Fold back",
		expanded,
		onExpandedChange,
		hidden,
		onHiddenChange,
		hiddenLabel = "Hidden columns",
		showAllLabel = "Show all",
		hiddenItem,
		dropAtTop,
		isDroppable,
		movedLabel = (column, { position, total }) =>
			`Moved to ${column.label}, ${position} of ${total}`,
		class: className,
	}: Props<T, C> = $props();

	const board = createKanbanBoardState<T, C>(() => ({
		columns,
		items,
		getId,
		getColumn,
		onMove,
		boardOrder,
		manualTiebreak,
		sortKeys,
		sortKey,
		onSelect,
		limit,
		expanded,
		onExpandedChange,
		hidden,
		onHiddenChange,
		dropAtTop,
		isDroppable,
		onDropped: (id, columnId, done) => void announceMove(id, columnId, done),
		onHidden: (columnId) =>
			keepFocus(`[data-kanban-column="${CSS.escape(columnId)}"]`, [
				`[data-kanban-hidden="${CSS.escape(columnId)}"] button`,
				".kanban-rail button",
			]),
		onShown: (columnId) =>
			keepFocus(".kanban-rail", [`[data-kanban-column="${CSS.escape(columnId)}"] [role="region"]`]),
	}));
	const dnd = board.dnd;
	const rail = board.rail;

	type ColumnView = KanbanColumnView<T, C>;

	const uid = $props.id();
	const hintId = `${uid}-hint`;
	let boardEl: HTMLDivElement | undefined = $state();
	let live: LiveRegion | undefined = $state();

	// Only a board with its own order can put a card one slot up or down.
	let ordered = $derived(sortKey === "manual" && !!boardOrder);
	let hint = $derived(
		moveHint ??
			`Press Alt plus Left or Right arrow to move between columns.${ordered ? " Alt plus Up or Down arrow moves it within its column." : ""}`,
	);

	/** Focus inside a part that is about to go moves to the first of `targets` that takes it. */
	function keepFocus(leaving: string, targets: string[]) {
		if (!boardEl?.querySelector(leaving)?.contains(document.activeElement)) return;
		void focusAfterRender(boardEl, ...targets);
	}

	/** Reads out where a card landed once it's saved. A move the caller refused says nothing. */
	async function announceMove(id: string, columnId: string, done: void | Promise<void>) {
		await done;
		await tick();
		const column = columns.find((entry) => entry.id === columnId);
		const list = board.sortedByColumn(columnId);
		const position = list.findIndex((item) => getId(item) === id) + 1;
		if (!column || position === 0) return;
		void live?.announce(movedLabel(column, { position, total: list.length }));
	}

	/** The tallest the board has been since the card was picked up. */
	let floor = $state(0);

	/** A slot half shut beside one half open is shorter than either, and a board that shrinks slides
	 * out from under the pointer. So it only grows while a card is held. */
	function holdHeight() {
		floor = Math.max(floor, boardEl?.getBoundingClientRect().height ?? 0);
	}

	/** The slot opens from nothing: its own margin takes back the well's gap, which `slide` leaves. */
	function openSlot(node: HTMLElement, motion: TransitionConfig): TransitionConfig {
		const height = board.slotHeight;
		const gap = Number.parseFloat(getComputedStyle(node.parentElement ?? node).rowGap) || 0;
		return {
			...motion,
			css: (t, u) =>
				`overflow: clip; min-height: 0; height: ${t * height}px; margin-bottom: ${-u * gap}px; opacity: ${t}`,
		};
	}

	async function onCardKeyDown(e: KeyboardEvent, id: string) {
		const moved = board.onCardKeyDown(e, id);
		if (!moved) return;
		await announceMove(id, moved.column.id, moved.done);
		await focusAfterRender(boardEl, `[data-kanban-card="${CSS.escape(id)}"]`);
	}
</script>

{#snippet dropSlot()}
	<div
		class={cn("kanban-drop-slot min-h-10 shrink-0", workLooks.hole)}
		aria-hidden="true"
		style:height="{board.slotHeight}px"
		transition:openSlot={board.slotMotion}
	></div>
{/snippet}

{#snippet card(column: C, item: T, index: number, list: T[], outOfSight = false)}
	{const id = $derived(getId(item))}
	{const cardId = $derived(`${uid}-card-${encodeURIComponent(id)}`)}
	{const nextId = $derived(board.idAt(list, index + 1))}
	{const isSource = $derived(dnd.isDragSource(id))}
	<!-- The slot right after the held card is its own spot, so the card's place shows it instead. -->
	{const atOrigin = $derived(
		!dnd.dragOver || (dnd.dragOver.columnId === column.id && dnd.dragOver.overId === nextId),
	)}
	{#if
		dnd.showIndicatorBefore(column.id, id) &&
		!outOfSight &&
		!isSource &&
		board.idAt(list, index - 1) !== dnd.draggedId
	}
		{@render dropSlot()}
	{/if}
	<!-- WHY: a card is a list item that takes focus for the Alt+arrow move; making it a button would hide the list from screen readers. -->
	<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
	<div
		role="listitem"
		tabindex="0"
		id={cardId}
		data-kanban-card={id}
		aria-label={getLabel?.(item)}
		aria-labelledby={getLabel ? undefined : cardId}
		aria-describedby={hintId}
		aria-keyshortcuts="Alt+ArrowLeft Alt+ArrowRight{ordered ? ' Alt+ArrowUp Alt+ArrowDown' : ''}"
		draggable="true"
		ondragstart={(e) => {
			liftDragImage(e);
			floor = 0;
			holdHeight();
			board.pickUp(e, id);
		}}
		ondragend={() => {
			dnd.resetDrag();
			rail.dragOverHidden = null;
		}}
		onkeydown={(e) => void onCardKeyDown(e, id)}
		class={cn(
			"kanban-card cursor-grab focus-visible:shadow-(--ring-focus) active:cursor-grabbing",
			workLooks.card,
			isSource && (atOrigin ? cn("kanban-origin-slot", workLooks.hole) : "kanban-lifted-out"),
		)}
	>
		{@render renderCard(item, { columnId: column.id, index })}
	</div>
{/snippet}

{#snippet columnShell(entry: ColumnView, extra: Record<string, unknown>)}
	{const { column, all, head, tail, open, capped } = $derived(entry)}
	{const active = $derived(dnd.dragOver?.columnId === column.id)}
	{const context = $derived(board.contextOf(entry, active))}
	{const showTail = $derived(tail.length > 0)}
	{const list = $derived([...head, ...tail])}
	{const shown = $derived(capped ? head : list)}
	<!-- Right before the fold's first card is the end of what a folded column shows. -->
	{const atEnd = $derived(
		dnd.showIndicatorEnd(column.id) ||
			(capped && active && tail.some((item) => getId(item) === dnd.dragOver?.overId)),
	)}
	<KanbanColumn
		{...extra}
		data-kanban-column={column.id}
		hue={column.hue}
		{active}
		collapsing={rail.collapsing.has(column.id)}
		expanding={rail.expanding.has(column.id)}
		ariaLabel={column.ariaLabel ?? column.label}
		ondragover={(e) => dnd.onWellDragOver(e, column.id)}
		ondrop={(e) => board.drop(e, column.id)}
	>
		{#snippet header()}
			<KanbanColumnHead
				{column}
				{context}
				{columnHeader}
				{onAdd}
				{addLabel}
				foldable={entry.foldable}
				columnOpen={board.expandedIds.includes(column.id)}
				onToggle={() => board.toggleColumn(column.id)}
				{expandColumnLabel}
				{collapseColumnLabel}
			/>
		{/snippet}

		<!-- contents: the list owns the cards for screen readers and leaves the column's flex gap alone. -->
		{#if head.length > 0}
			<div role="list" class="contents">
				{#each head as item, index (getId(item))}
					{@render card(column, item, index, list)}
				{/each}
			</div>
		{/if}

		<!-- The root renders no element, so the fold and its button stay items of the column's flex well. -->
		<Collapsible.Root
			bind:open={() => open, (next) => (next ? board.expand(column.id) : board.collapse(column.id))}
		>
			{#snippet child()}
				{#if showTail}
					<!-- The tail sits shut in a 0fr row, so opening and closing animate its height. -->
					<Collapsible.Content forceMount>
						{#snippet child({ props })}
							<div {...props} class="kanban-fold" data-open={open} inert={!open}>
								<div class="kanban-fold-inner" role="list">
									{#each tail as item, index (getId(item))}
										{@render card(column, item, head.length + index, list, !open)}
									{/each}
								</div>
							</div>
						{/snippet}
					</Collapsible.Content>
				{/if}

				{#if atEnd && board.idAt(shown, shown.length - 1) !== dnd.draggedId}
					{@render dropSlot()}
				{/if}

				{#if tail.length > 0 || open}
					<Collapsible.Trigger>
						{#snippet child({ props })}
							<Button
								{...props}
								variant="ghost"
								size="sm"
								class={cn(
									"shrink-0 justify-start gap-1.5 px-2 text-xs font-normal text-muted-foreground",
									workLooks.foldButton,
								)}
							>
								<KanbanFoldChevron {open} class="size-3.5" />
								<span class="tabular-nums">{open ? lessLabel : moreLabel(tail.length)}</span>
							</Button>
						{/snippet}
					</Collapsible.Trigger>
				{/if}
			{/snippet}
		</Collapsible.Root>

		{#if columnFooter}
			{@render columnFooter(column, context)}
		{/if}

		{#if all.length === 0 && !active}
			<div class={cn(workLooks.hole, "py-6 text-center text-xs text-muted-foreground")}>
				{emptyLabel}
			</div>
		{/if}
	</KanbanColumn>
{/snippet}

<!-- The board takes the drag between two columns, so the slot holds there and a card can drop. -->
<div
	bind:this={boardEl}
	role="presentation"
	style:min-height={dnd.draggedId === null ? undefined : `${floor}px`}
	ondragover={(e) => {
		dnd.onBoardDragOver(e);
		if (dnd.draggedId !== null) holdHeight();
	}}
	ondragleave={dnd.onDragLeave}
	ondrop={(e) => board.drop(e)}
	class={cn(
		"kanban-board @container/kanban-board flex min-h-0 flex-1 items-stretch gap-4 overflow-x-auto pb-2",
		"max-sm:-mx-4 max-sm:snap-x max-sm:snap-proximity max-sm:scroll-px-4 max-sm:px-4",
		className,
	)}
>
	{#each board.view as entry (entry.column.id)}
		{const column = $derived(entry.column)}
		{#if !rail.hiddenSet.has(column.id) || rail.collapsing.has(column.id)}
			{#if wrapColumn}
				{#snippet inner(props: Record<string, unknown>)}
					{@render columnShell(entry, props)}
				{/snippet}
				{@render wrapColumn(column, inner)}
			{:else}
				{@render columnShell(entry, {})}
			{/if}
		{/if}
	{/each}

	{#if board.hiddenColumns.length > 0}
		<KanbanHiddenRail
			columns={board.hiddenColumns}
			{rail}
			countOf={(columnId) => board.sortedByColumn(columnId).length}
			{hiddenLabel}
			{showAllLabel}
			{hiddenItem}
		/>
	{/if}

	<LiveRegion bind:this={live} />
	<p id={hintId} hidden>{hint}</p>
</div>

<style>
	@layer theme, base, components, utilities;

	@layer components {
		/* A grid row folds the card out of the column smoothly, so the cards below slide up. */
		.kanban-card {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: 1fr;
			transition:
				grid-template-rows var(--duration-quick) var(--ease-smooth-out),
				margin-top var(--duration-quick) var(--ease-smooth-out);
		}

		.kanban-card > :global(*) {
			min-height: 0;
		}

		/* -0.375rem cancels the column's gap-1.5, so a folded card leaves no gap behind. */
		.kanban-lifted-out {
			grid-template-rows: 0fr;
			margin-top: -0.375rem;
		}

		/* WHY !important: the card's padding and border are utilities, and they'd hold 20px open. */
		.kanban-lifted-out > :global(*) {
			overflow: hidden;
			visibility: hidden;
			padding-block: 0 !important;
			border-block-width: 0 !important;
			transition: padding var(--duration-quick) var(--ease-smooth-out) !important;
		}

		/* The fold: height rides grid-template-rows 0fr to 1fr and the shorter fade leads.
		   Shut, -0.375rem cancels the well's gap-1.5, so a closed fold leaves no gap. */
		.kanban-fold {
			display: grid;
			grid-template-rows: 0fr;
			margin-top: -0.375rem;
			opacity: 0;
			transition:
				grid-template-rows var(--duration-fast) var(--ease-smooth-out),
				margin-top var(--duration-fast) var(--ease-smooth-out),
				opacity var(--duration-quick) var(--ease-smooth-out);
		}

		.kanban-fold[data-open="true"] {
			grid-template-rows: 1fr;
			margin-top: 0;
			opacity: 1;
		}

		/* clip, not hidden, lets a lifted card's shadow out. relative keeps cards' absolute
		   sr-only labels clipped, or they hang below a shut fold and scroll the page (TSK-1617). */
		.kanban-fold-inner {
			position: relative;
			display: flex;
			flex-direction: column;
			gap: 0.375rem;
			min-height: 0;
			overflow: clip;
			overflow-clip-margin: 0.375rem;
		}

		/* The held card's place keeps its hole, never its content. */
		.kanban-origin-slot > :global(*) {
			visibility: hidden;
		}

		@media (prefers-reduced-motion: reduce) {
			.kanban-card,
			.kanban-fold {
				transition: none;
			}

			.kanban-lifted-out > :global(*) {
				transition: none !important;
			}
		}
	}
</style>
