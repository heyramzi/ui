import { moveToSlot, stepInColumn } from "#src/work/board-order.js";
import type { KanbanBoardInput } from "#src/work/kanban-board-state.svelte.js";
import type { KanbanColumn as KanbanColumnDef, KanbanMove } from "#src/work/kanban-types.js";

export type KanbanKeyboardConfig<T, C extends KanbanColumnDef> = {
  input: () => KanbanBoardInput<T, C>;
  canDrop: (columnId: string) => boolean;
  isHidden: (columnId: string) => boolean;
  sortedByColumn: (columnId: string) => T[];
  isCapped: (columnId: string, total: number) => boolean;
  moveAndPin: (id: string, move: KanbanMove) => void | Promise<void>;
};

/** A keyboard move: the column the card went to, and the caller's `onMove` result. */
export type KanbanKeyboardMove<C> = { column: C; done: void | Promise<void> };

/** The card's keydown handler: Enter or Space selects, Alt + arrow moves. */
export function createCardKeyDown<T, C extends KanbanColumnDef>(
  config: KanbanKeyboardConfig<T, C>,
) {
  const { input, canDrop, isHidden, sortedByColumn, isCapped, moveAndPin } = config;

  /**
   * Alt + ArrowLeft/Right moves the focused card to the next droppable column, and Alt +
   * ArrowUp/Down moves it one slot in its own, so the keyboard gets all of drag's onMove
   * contract. Returns the move, if one ran.
   */
  return function onCardKeyDown(e: KeyboardEvent, id: string): KanbanKeyboardMove<C> | undefined {
    const { onSelect, items, getId, getColumn, columns, sortKey, dropAtTop, boardOrder } = input();
    if (onSelect && e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      onSelect(id);
      return;
    }
    if (!e.altKey || !e.key.startsWith("Arrow")) return;
    const item = items.find((entry) => getId(entry) === id);
    if (!item) return;
    const current = getColumn(item);
    const at = columns.findIndex((c) => c.id === current);
    if (at === -1) return;
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      if (sortKey !== "manual" || !boardOrder || !canDrop(current)) return;
      e.preventDefault();
      const dir = e.key === "ArrowDown" ? 1 : -1;
      const move = stepInColumn(sortedByColumn(current), id, dir, current, getId, boardOrder);
      return move && { column: columns[at], done: moveAndPin(id, move) };
    }
    const dir = e.key === "ArrowRight" ? 1 : -1;
    for (let i = at + dir; i >= 0 && i < columns.length; i += dir) {
      const target = columns[i];
      if (!canDrop(target.id) || isHidden(target.id) || target.id === current) continue;
      e.preventDefault();
      if (sortKey === "manual") {
        const column = sortedByColumn(target.id).filter((entry) => getId(entry) !== id);
        const atTop = dropAtTop?.(target.id) ?? isCapped(target.id, column.length + 1);
        const index = atTop ? 0 : column.length;
        const move = moveToSlot(column, index, target.id, getId, boardOrder);
        return { column: target, done: moveAndPin(id, move) };
      }
      return { column: target, done: moveAndPin(id, { columnId: target.id }) };
    }
  };
}
