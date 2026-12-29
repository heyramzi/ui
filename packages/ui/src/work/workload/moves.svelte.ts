import { applyPlan } from "#src/work/workload/logic.js";
import type { WorkloadPlan, WorkloadTask } from "#src/work/workload/types.js";

type Move = {
  plan: WorkloadPlan;
  /** The caller's list and this task's place in it when the move began. */
  tasks: readonly WorkloadTask[];
  place: string;
  saved: boolean;
};

export type FailedMove = { taskId: string; title: string; plan: WorkloadPlan };

type Config = {
  tasks: () => readonly WorkloadTask[];
  days: () => readonly string[];
  onPlan: () => ((taskId: string, plan: WorkloadPlan) => void | Promise<void>) | undefined;
};

const placeOf = (task: WorkloadTask) =>
  `${task.personId}|${task.days.map((day) => `${day.date}:${day.minutes}`).join()}`;

/**
 * Shows a move at once, before the caller has saved it. The move steps aside when the caller's own
 * list catches up, and a save that fails takes it back.
 */
export function createMoves(config: Config) {
  let moves = $state.raw(new Map<string, Move>());
  let failed = $state.raw<FailedMove | null>(null);
  /** The last task that moved, so only its row animates. */
  let lastId = $state<string | null>(null);

  let shown = $derived.by(() => {
    const tasks = config.tasks();
    if (moves.size === 0) return tasks;
    return tasks.map((task) => {
      const held = moves.get(task.id);
      if (!held) return task;
      const caughtUp = held.saved && (held.tasks !== tasks || held.place !== placeOf(task));
      return caughtUp ? task : applyPlan(task, held.plan, config.days());
    });
  });

  function put(id: string, next: Move | null): void {
    const all = new Map(moves);
    if (next) all.set(id, next);
    else all.delete(id);
    moves = all;
  }

  /** Resolves to false when the save failed and the task went back. */
  async function move(taskId: string, plan: WorkloadPlan): Promise<boolean> {
    const onPlan = config.onPlan();
    const tasks = config.tasks();
    const task = tasks.find((entry) => entry.id === taskId);
    if (!onPlan || !task) return false;
    const mine: Move = { plan, tasks, place: placeOf(task), saved: false };
    failed = null;
    lastId = taskId;
    put(taskId, mine);
    try {
      await onPlan(taskId, plan);
      if (moves.get(taskId) === mine) put(taskId, { ...mine, saved: true });
      return true;
    } catch {
      // A newer move of the same task has taken over, so this answer no longer matters.
      if (moves.get(taskId) !== mine) return true;
      put(taskId, null);
      failed = { taskId, title: task.title, plan };
      return false;
    }
  }

  return {
    get tasks() {
      return shown;
    },
    get failed() {
      return failed;
    },
    get lastId() {
      return lastId;
    },
    move,
    dismiss() {
      failed = null;
    },
  };
}
