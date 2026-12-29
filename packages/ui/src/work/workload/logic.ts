import { parseMinutes } from "#src/work/time/duration.js";
import type {
  WorkloadCell,
  WorkloadEntry,
  WorkloadLoad,
  WorkloadPerson,
  WorkloadPlan,
  WorkloadRow,
  WorkloadTask,
} from "#src/work/workload/types.js";

/** Adds up entries. A task in several of them counts once, and its shares add up. */
export function loadOf(entries: readonly WorkloadEntry[], capacity: number | null): WorkloadLoad {
  const ids = new Set<string>();
  const blank = new Set<string>();
  let minutes = 0;
  for (const { task, minutes: share } of entries) {
    ids.add(task.id);
    if (share === null) blank.add(task.id);
    else minutes += share;
  }
  // Past capacity is certain even with estimates missing. Room left isn't.
  const over = capacity === null ? 0 : Math.max(0, minutes - capacity);
  const left = capacity === null || blank.size > 0 ? null : Math.max(0, capacity - minutes);
  return { count: ids.size, unestimated: blank.size, minutes, capacity, over, left };
}

/** What one day can hold: the week's hours shared out over the working days. */
export function dayCapacity(capacity: number | null, days: number): number | null {
  return capacity === null || days === 0 ? null : Math.round(capacity / days);
}

function rowOf(
  person: WorkloadPerson | null,
  tasks: readonly WorkloadTask[],
  days: readonly string[],
  daysOff: ReadonlySet<string>,
): WorkloadRow {
  const capacity = person?.capacityMinutes ?? null;
  const perDay = dayCapacity(capacity, days.filter((date) => !daysOff.has(date)).length);
  const cells: WorkloadCell[] = days.map((date) => {
    const entries = tasks.flatMap((task): WorkloadEntry[] => {
      const share = task.days.find((day) => day.date === date);
      if (!share) return [];
      // A share can be known on a task whose own estimate isn't.
      const known = task.estimateMinutes !== null || share.minutes > 0;
      return [{ task, minutes: known ? share.minutes : null }];
    });
    return { date, entries, load: loadOf(entries, daysOff.has(date) ? null : perDay) };
  });
  return {
    person,
    cells,
    load: loadOf(
      cells.flatMap((cell) => cell.entries),
      capacity,
    ),
  };
}

/**
 * A row per person, in the order given and with the empty ones kept. Work with a day that nobody on
 * the list has goes last, in a row of its own that only exists when it holds something.
 */
export function buildRows(
  people: readonly WorkloadPerson[],
  tasks: readonly WorkloadTask[],
  days: readonly string[],
  daysOff: readonly string[] = [],
): WorkloadRow[] {
  const off = new Set(daysOff);
  const known = new Set(people.map((person) => person.id));
  const byPerson = new Map<string | null, WorkloadTask[]>();
  for (const task of tasks) {
    if (task.days.length === 0) continue;
    const key = task.personId !== null && known.has(task.personId) ? task.personId : null;
    const list = byPerson.get(key);
    if (list) list.push(task);
    else byPerson.set(key, [task]);
  }
  const rows = people.map((person) => rowOf(person, byPerson.get(person.id) ?? [], days, off));
  const loose = rowOf(null, byPerson.get(null) ?? [], days, off);
  return loose.load.count > 0 ? [...rows, loose] : rows;
}

const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

export type TrayFilter = {
  query?: string;
  /** Undefined is everyone, null is work nobody has. */
  personId?: string | null;
};

/** The tasks with no day, overdue ones apart. Each part keeps the caller's order. */
export function trayTasks(
  tasks: readonly WorkloadTask[],
  { query = "", personId }: TrayFilter = {},
): { overdue: WorkloadTask[]; rest: WorkloadTask[] } {
  const words = fold(query).split(/\s+/).filter(Boolean);
  const shown = tasks.filter((task) => {
    if (task.days.length > 0) return false;
    if (personId !== undefined && task.personId !== personId) return false;
    const text = fold(`${task.title} ${task.context ?? ""}`);
    return words.every((word) => text.includes(word));
  });
  return {
    overdue: shown.filter((task) => task.overdue),
    rest: shown.filter((task) => !task.overdue),
  };
}

/** A drop that changes nothing: the same person, on a day the task already has. */
export function isSamePlan(task: WorkloadTask, plan: WorkloadPlan): boolean {
  if (plan.date === null) return task.days.length === 0;
  return task.personId === plan.personId && task.days.some((day) => day.date === plan.date);
}

/**
 * The task as it will look once saved. It keeps its daily shares and runs from the new day over the
 * days on show, and what runs past them waits for the caller's own dates.
 */
export function applyPlan(
  task: WorkloadTask,
  plan: WorkloadPlan,
  days: readonly string[],
): WorkloadTask {
  if (plan.date === null) return { ...task, personId: plan.personId, days: [] };
  const from = days.indexOf(plan.date);
  const shares = task.days.length
    ? [...task.days].sort((a, b) => a.date.localeCompare(b.date)).map((day) => day.minutes)
    : [task.estimateMinutes ?? 0];
  const spread =
    from === -1
      ? [{ date: plan.date, minutes: shares[0] ?? 0 }]
      : shares.flatMap((minutes, i) => {
          const date = days[from + i];
          return date === undefined ? [] : [{ date, minutes }];
        });
  return { ...task, personId: plan.personId, days: spread };
}

/** "35", "35h", "7h 30m" and "37,5" to minutes. A bare number is hours, since it's a week's worth. */
export function parseHours(text: string): number | null {
  const value = text.trim();
  if (/^\d+(?:[.,]\d+)?$/.test(value)) return Math.round(Number(value.replace(",", ".")) * 60);
  return parseMinutes(value);
}
