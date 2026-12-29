import { createRawSnippet, flushSync, mount, tick, unmount } from "svelte";
import { describe, expect, it } from "vite-plus/test";
import KanbanBoard from "#src/work/kanban-board.svelte";
import type { KanbanMove } from "#src/work/kanban-types.js";

type Task = { id: string; columnId: string; title: string; boardOrder: string };

const columns = [
  { id: "todo", label: "To do" },
  { id: "doing", label: "In progress" },
  { id: "done", label: "Done" },
];

const renderCard = createRawSnippet((task: () => Task) => ({
  render: () => `<p>${task().title}</p>`,
}));

function render() {
  const props = $state({
    columns,
    items: [
      { id: "k1", columnId: "todo", title: "Draft notes", boardOrder: "a0" },
      { id: "k2", columnId: "doing", title: "Ship flow", boardOrder: "a0" },
    ] as Task[],
    getId: (t: Task) => t.id,
    getColumn: (t: Task) => t.columnId,
    boardOrder: (t: Task) => t.boardOrder,
    renderCard,
    onMove: (id: string, move: KanbanMove) => {
      props.items = props.items.map((t) =>
        t.id === id ? { ...t, columnId: move.columnId, boardOrder: move.boardOrder ?? "" } : t,
      );
    },
  });
  const target = document.createElement("div");
  document.body.appendChild(target);
  const app = mount(KanbanBoard<Task>, { target, props });
  flushSync();
  return {
    target,
    card: (id: string) => target.querySelector<HTMLElement>(`[data-kanban-card="${id}"]`),
    done: () => {
      void unmount(app);
      target.remove();
    },
  };
}

// Waits out the board's await of onMove and its tick, then Svelte's flush.
async function settle() {
  for (let i = 0; i < 4; i++) await tick();
  flushSync();
}

describe("KanbanBoard keyboard move", () => {
  it("keeps focus on the moved card in its new column and announces the move", async () => {
    const { target, card, done } = render();
    const before = card("k1");
    before?.focus();
    before?.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowRight", altKey: true, bubbles: true }),
    );
    await settle();

    const moved = card("k1");
    expect(moved?.closest('[aria-label="In progress"]')).not.toBeNull();
    expect(document.activeElement).toBe(moved);
    expect(target.querySelector('[role="status"]')?.textContent).toBe(
      "Moved to In progress, 2 of 2",
    );
    done();
  });

  it("moves a card one slot in its own column with Alt plus Up or Down", async () => {
    const { target, card, done } = render();
    const press = async (key: string) => {
      card("k1")?.dispatchEvent(new KeyboardEvent("keydown", { key, altKey: true, bubbles: true }));
      await settle();
    };
    const order = () =>
      [...target.querySelectorAll<HTMLElement>("[data-kanban-card]")].map(
        (el) => el.dataset.kanbanCard,
      );
    await press("ArrowRight");
    expect(order()).toEqual(["k2", "k1"]);
    await press("ArrowUp");
    expect(order()).toEqual(["k1", "k2"]);
    expect(target.querySelector('[role="status"]')?.textContent).toBe(
      "Moved to In progress, 1 of 2",
    );
    done();
  });

  it("names a card by its own text and describes it with the move hint", () => {
    const { card, done } = render();
    const el = card("k1");
    expect(el?.hasAttribute("aria-label")).toBe(false);
    expect(el?.getAttribute("aria-labelledby")).toBe(el?.id);
    const hint = document.getElementById(el?.getAttribute("aria-describedby") ?? "");
    expect(hint?.textContent).toContain("Alt plus Up or Down arrow");
    done();
  });

  it("puts every card inside a list", () => {
    const { target, done } = render();
    for (const item of target.querySelectorAll('[role="listitem"]')) {
      expect(item.parentElement?.getAttribute("role")).toBe("list");
    }
    done();
  });
});

describe("KanbanBoard drag", () => {
  let held = "";

  /** jsdom has no DragEvent and lays nothing out: every card is 0px tall at the top of the page. */
  function drag(type: string, target: Element | null | undefined, clientY = 0) {
    const event = new Event(type, { bubbles: true, cancelable: true });
    const dataTransfer = {
      getData: () => held,
      setData: (_: string, value: string) => (held = value),
      setDragImage: () => {},
    };
    target?.dispatchEvent(Object.assign(event, { clientX: 0, clientY, dataTransfer }));
    flushSync();
    return event;
  }

  /** Card `k1` picked up from To do, over a board with `count` cards in progress. */
  async function hold(count: number, droppable = true) {
    const moves: [string, KanbanMove][] = [];
    const target = document.createElement("div");
    document.body.appendChild(target);
    const cards = Array.from({ length: count }, (_, i) => ({
      id: `d${i}`,
      columnId: "doing",
      title: `Card ${i}`,
      boardOrder: `a${i}`,
    }));
    const app = mount(KanbanBoard<Task>, {
      target,
      props: {
        columns: columns.map((c) => (c.id === "doing" ? { ...c, droppable } : c)),
        items: [{ id: "k1", columnId: "todo", title: "Held", boardOrder: "a0" }, ...cards],
        getId: (t: Task) => t.id,
        getColumn: (t: Task) => t.columnId,
        boardOrder: (t: Task) => t.boardOrder,
        renderCard,
        onMove: (id: string, move: KanbanMove) => void moves.push([id, move]),
        movedLabel: () => "Moved",
      },
    });
    flushSync();
    drag("dragstart", target.querySelector('[data-kanban-card="k1"]'));
    await new Promise((resolve) => requestAnimationFrame(resolve));
    flushSync();
    return {
      moves,
      root: target.querySelector(".kanban-board"),
      well: target.querySelector('[aria-label="In progress"]'),
      slots: () => target.querySelectorAll(".kanban-drop-slot").length,
      done: () => {
        void unmount(app);
        target.remove();
      },
    };
  }

  it("drops at the end of a folded column, right after the last card in view", async () => {
    const { moves, well, slots, done } = await hold(7);
    drag("dragover", well, 900);
    expect(slots()).toBe(1);
    drag("drop", well, 900);
    expect(moves).toMatchObject([["k1", { columnId: "doing", beforeId: "d4", afterId: "d5" }]]);
    done();
  });

  it("keeps the slot between two columns, and a drop there lands in it once", async () => {
    const { moves, root, well, slots, done } = await hold(2);
    drag("dragover", well, 900);
    expect(drag("dragover", root, 900).defaultPrevented).toBe(true);
    expect(slots()).toBe(1);
    drag("drop", root, 900);
    expect(moves).toMatchObject([["k1", { columnId: "doing", beforeId: "d1", afterId: null }]]);
    // This caller never moves the card, so nothing says it moved.
    await settle();
    expect(root?.querySelector('[role="status"]')?.textContent).toBe("");
    done();
  });

  it("opens no slot in a column that takes no drop", async () => {
    const { moves, well, slots, done } = await hold(2, false);
    expect(drag("dragover", well, 900).defaultPrevented).toBe(false);
    drag("drop", well, 900);
    expect(slots()).toBe(0);
    expect(moves).toEqual([]);
    done();
  });
});
