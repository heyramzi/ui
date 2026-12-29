import { untrack } from "svelte";
import { SvelteSet } from "svelte/reactivity";
import { prefersReducedMotion } from "svelte/motion";
import { cubicOut } from "svelte/easing";
import { durationMs } from "#src/lib/motion.js";
import { compareRows } from "#src/work/board-order.js";
import { createKanbanDnd } from "#src/work/use-kanban-dnd.svelte.js";
import { createKanbanRailState } from "#src/work/kanban-rail-state.svelte.js";
import { createCardKeyDown } from "#src/work/kanban-keyboard.js";
import type {
  KanbanColumn as KanbanColumnDef,
  KanbanColumnContext,
  KanbanMove,
  KanbanSortKey,
} from "#src/work/kanban-types.js";

/** The board props the state reads, with the board's defaults already applied. */
export type KanbanBoardInput<T, C extends KanbanColumnDef> = {
  columns: C[];
  items: T[];
  getId: (item: T) => string;
  getColumn: (item: T) => string;
  onMove: (id: string, move: KanbanMove) => void | Promise<void>;
  boardOrder?: (item: T) => string | null | undefined;
  manualTiebreak?: (a: T, b: T) => number;
  sortKeys: KanbanSortKey<T>[];
  sortKey: string;
  onSelect?: (id: string) => void;
  limit: number | ((columnId: string) => number | undefined);
  expanded?: string[];
  onExpandedChange?: (ids: string[]) => void;
  hidden?: string[];
  onHiddenChange?: (ids: string[]) => void;
  dropAtTop?: (columnId: string) => boolean;
  isDroppable?: (columnId: string) => boolean;
  /** A card was dropped by pointer or touch, with the caller's `onMove` result. */
  onDropped: (id: string, columnId: string, done: void | Promise<void>) => void;
  /** A column went into the rail or came back, as the page is about to redraw. */
  onHidden: (columnId: string) => void;
  onShown: (columnId: string) => void;
};

/** One column as the board renders it: every card, the head over the fold and the tail in it. */
export type KanbanColumnView<T, C extends KanbanColumnDef> = {
  column: C;
  all: T[];
  head: T[];
  tail: T[];
  foldable: boolean;
  open: boolean;
  capped: boolean;
};

/**
 * A board's state: sort, the per-column fold and cap, and the drag wiring. The hidden rail
 * lives in `rail`, the keyboard move in `onCardKeyDown`.
 * Call it during component init, since it registers an effect. `input` is read on every use.
 */
export function createKanbanBoardState<T, C extends KanbanColumnDef>(
  input: () => KanbanBoardInput<T, C>,
) {
  // The drop slot takes the held card's height, so the column doesn't jump when it lands.
  let slotHeight = $state(0);
  // A card that lands in another column takes the slot's place at once, or the two would stack.
  let landed = $state(false);
  let slotMotion = $derived({
    duration: landed || prefersReducedMotion.current ? 0 : durationMs("quick"),
    easing: cubicOut,
  });

  let internalExpanded = $state<string[]>([]);
  let expandedIds = $derived(input().expanded ?? internalExpanded);

  function sortedByColumn(columnId: string): T[] {
    const { items, getColumn } = input();
    return items
      .filter((item) => getColumn(item) === columnId)
      .sort((a, b) => compareRows(a, b, input()));
  }

  function idAt(list: T[], index: number): string | null {
    const item = list[index];
    return item === undefined ? null : input().getId(item);
  }

  function capOf(columnId: string): number | undefined {
    const { limit } = input();
    return typeof limit === "function" ? limit(columnId) : limit;
  }

  /** The column holds more cards than its cap, so it gets a fold. */
  function isFoldable(columnId: string, total: number): boolean {
    const cap = capOf(columnId);
    return cap !== undefined && total > cap;
  }

  // Open from this board's "Show N more", on top of the header caret's `expanded`.
  const laneOpen = new SvelteSet<string>();

  function isOpen(columnId: string): boolean {
    return expandedIds.includes(columnId) || laneOpen.has(columnId);
  }

  /** The fold is shut, so the tail is out of sight. */
  function isCapped(columnId: string, total: number): boolean {
    return isFoldable(columnId, total) && !isOpen(columnId);
  }

  // A card moved into a folded column stays in view, wherever its sort puts it.
  const pinned = new SvelteSet<string>();

  // The caret folding a column shuts this board's own fold of it too, so every lane lands on the cap.
  let previousExpanded: string[] = [];
  $effect(() => {
    const now = expandedIds;
    untrack(() => {
      for (const id of previousExpanded) if (!now.includes(id)) shut(id);
    });
    previousExpanded = [...now];
  });

  function moveAndPin(id: string, move: KanbanMove): void | Promise<void> {
    pinned.add(id);
    return input().onMove(id, move);
  }

  function canDrop(columnId: string): boolean {
    const { isDroppable, columns } = input();
    return isDroppable?.(columnId) ?? columns.find((c) => c.id === columnId)?.droppable ?? true;
  }

  function setExpanded(next: string[]): void {
    internalExpanded = next;
    input().onExpandedChange?.(next);
  }

  // Shutting drops the column's pins, so the fold closes to exactly its cap.
  function shut(columnId: string): void {
    laneOpen.delete(columnId);
    for (const item of sortedByColumn(columnId)) pinned.delete(input().getId(item));
  }

  /** "Show N more": opens this board's cell only. */
  function expand(columnId: string): void {
    laneOpen.add(columnId);
  }

  /** "Show less": shuts this board's cell, and lifts the caret's open if it was the caret's. */
  function collapse(columnId: string): void {
    shut(columnId);
    if (expandedIds.includes(columnId)) setExpanded(expandedIds.filter((id) => id !== columnId));
  }

  /** The header caret: the whole column, in every board that shares `expanded`. */
  function toggleColumn(columnId: string): void {
    if (expandedIds.includes(columnId)) collapse(columnId);
    else setExpanded([...expandedIds, columnId]);
  }

  const dnd = createKanbanDnd<T>({
    items: () => input().items,
    getId: (item) => input().getId(item),
    getColumn: (item) => input().getColumn(item),
    getColumnItems: sortedByColumn,
    getSortKey: () => input().sortKey,
    // A getter: a board with no order key hands out moves with none.
    get boardOrder() {
      return input().boardOrder;
    },
    onMove: (id, move) => input().onDropped(id, move.columnId, moveAndPin(id, move)),
    dropAtTop: (columnId) => input().dropAtTop?.(columnId) ?? false,
    isDroppable: canDrop,
  });

  function pickUp(e: DragEvent, id: string): void {
    slotHeight = (e.currentTarget as HTMLElement).getBoundingClientRect().height;
    landed = false;
    dnd.onDragStart(e, id);
  }

  /** `columnId` is left out for a drop between two columns, which lands in the open slot. */
  function drop(e: DragEvent, columnId?: string): void {
    const target = columnId ?? dnd.dragOver?.columnId;
    const { items, getId, getColumn } = input();
    const item = items.find((entry) => getId(entry) === dnd.draggedId);
    if (item !== undefined && target !== undefined) landed = getColumn(item) !== target;
    if (columnId === undefined) dnd.onBoardDrop(e);
    else dnd.onDrop(e, columnId);
  }

  const rail = createKanbanRailState({
    hidden: () => input().hidden,
    onHiddenChange: () => input().onHiddenChange,
    onHidden: (columnId) => input().onHidden(columnId),
    onShown: (columnId) => input().onShown(columnId),
    canDrop,
    dnd,
  });

  const onCardKeyDown = createCardKeyDown<T, C>({
    input,
    canDrop,
    isHidden: (columnId) => rail.hiddenSet.has(columnId),
    sortedByColumn,
    isCapped,
    moveAndPin,
  });

  let view = $derived(
    input().columns.map((column): KanbanColumnView<T, C> => {
      const all = sortedByColumn(column.id);
      const cap = capOf(column.id);
      const foldable = isFoldable(column.id, all.length);
      const open = foldable && isOpen(column.id);
      if (!foldable || cap === undefined) {
        return { column, all, head: all, tail: [] as T[], foldable, open, capped: false };
      }
      // Head: the first `cap` cards plus any pinned ones, in sort order. The fold holds the rest.
      const head: T[] = [];
      const tail: T[] = [];
      all.forEach((item, index) => {
        (index < cap || pinned.has(input().getId(item)) ? head : tail).push(item);
      });
      return { column, all, head, tail, foldable, open, capped: !open && tail.length > 0 };
    }),
  );

  let hiddenColumns = $derived(input().columns.filter((column) => rail.hiddenSet.has(column.id)));

  function contextOf(entry: KanbanColumnView<T, C>, active: boolean): KanbanColumnContext {
    const { column, all, head, capped } = entry;
    return {
      count: all.length,
      active,
      shown: capped ? head.length : all.length,
      capped,
      hide: () => rail.hide(column.id),
      expand: () => expand(column.id),
      collapse: () => collapse(column.id),
    };
  }

  return {
    get slotHeight() {
      return slotHeight;
    },
    get slotMotion() {
      return slotMotion;
    },
    get expandedIds() {
      return expandedIds;
    },
    get view() {
      return view;
    },
    get hiddenColumns() {
      return hiddenColumns;
    },
    dnd,
    pickUp,
    drop,
    rail,
    sortedByColumn,
    idAt,
    expand,
    collapse,
    toggleColumn,
    onCardKeyDown,
    contextOf,
  };
}

export type KanbanBoardState<T, C extends KanbanColumnDef> = ReturnType<
  typeof createKanbanBoardState<T, C>
>;
