import { SvelteSet } from "svelte/reactivity";
import { durationMs } from "#src/lib/motion.js";

export type KanbanRailConfig = {
  /** The board's controlled `hidden`, or undefined to let the rail remember. */
  hidden: () => string[] | undefined;
  onHiddenChange: () => ((ids: string[]) => void) | undefined;
  /** A column joined the rail, or left it. Focus may sit on what is about to go. */
  onHidden: (columnId: string) => void;
  onShown: (columnId: string) => void;
  canDrop: (columnId: string) => boolean;
  dnd: { clearDragOver: () => void; onDrop: (e: DragEvent, columnId: string) => void };
};

/** The rail of hidden columns: which are folded, the fold and unfold timing, and drops onto it. */
export function createKanbanRailState(config: KanbanRailConfig) {
  const { canDrop, dnd } = config;
  let internalHidden = $state<string[]>([]);
  let hiddenIds = $derived(config.hidden() ?? internalHidden);
  let hiddenSet = $derived(new Set(hiddenIds));

  let railOpen = $state(true);
  let dragOverHidden = $state<string | null>(null);
  const collapsing = new SvelteSet<string>();
  const expanding = new SvelteSet<string>();
  const leaving = new SvelteSet<string>();

  function setHidden(next: string[]): void {
    internalHidden = next;
    config.onHiddenChange()?.(next);
  }

  // Fold: the column fades out first, then leaves the row and joins the rail.
  function hide(columnId: string): void {
    if (hiddenSet.has(columnId) || collapsing.has(columnId)) return;
    collapsing.add(columnId);
    setTimeout(() => {
      setHidden([...hiddenIds, columnId]);
      collapsing.delete(columnId);
      config.onHidden(columnId);
    }, durationMs("slow"));
  }

  // Unfold: the rail entry leaves, then the column grows back in.
  function show(columnId: string): void {
    leaving.add(columnId);
    setTimeout(() => {
      leaving.delete(columnId);
      expanding.add(columnId);
      setHidden(hiddenIds.filter((id) => id !== columnId));
      config.onShown(columnId);
      setTimeout(() => expanding.delete(columnId), durationMs("slow"));
    }, durationMs("quick"));
  }

  function showAll(): void {
    const ids = [...hiddenIds];
    for (const id of ids) leaving.add(id);
    setTimeout(() => {
      leaving.clear();
      for (const id of ids) expanding.add(id);
      setHidden([]);
      if (ids[0] !== undefined) config.onShown(ids[0]);
      setTimeout(() => {
        for (const id of ids) expanding.delete(id);
      }, durationMs("slow"));
    }, durationMs("quick"));
  }

  function onHiddenDragOver(e: DragEvent, columnId: string): void {
    if (!canDrop(columnId)) return;
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
    if (dragOverHidden !== columnId) dragOverHidden = columnId;
    dnd.clearDragOver();
  }

  function onHiddenDragLeave(e: DragEvent): void {
    if (!(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node)) dragOverHidden = null;
  }

  // A card dropped on a folded column brings the column back and lands in it.
  function onHiddenDrop(e: DragEvent, columnId: string): void {
    dragOverHidden = null;
    dnd.onDrop(e, columnId);
    show(columnId);
  }

  return {
    get hiddenSet() {
      return hiddenSet;
    },
    get railOpen() {
      return railOpen;
    },
    set railOpen(value: boolean) {
      railOpen = value;
    },
    get dragOverHidden() {
      return dragOverHidden;
    },
    set dragOverHidden(value: string | null) {
      dragOverHidden = value;
    },
    collapsing,
    expanding,
    leaving,
    hide,
    show,
    showAll,
    onHiddenDragOver,
    onHiddenDragLeave,
    onHiddenDrop,
  };
}

export type KanbanRailState = ReturnType<typeof createKanbanRailState>;
