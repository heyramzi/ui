import type { LibraryGroup, LibraryTask } from "#src/work/library/library-types.js";

/** A task the search kept, with the SOP section that matched when the row itself doesn't show why. */
export type LibraryHit = { task: LibraryTask; step: string | null };

export type LibrarySection = { group: LibraryGroup; hits: LibraryHit[] };

/** Lower case with no accents, so "cloture" finds "Clôture". */
const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Keeps a task when every word is somewhere in its title, owner, lead or steps. */
export function searchLibrary(tasks: LibraryTask[], query: string): LibraryHit[] {
  const words = plain(query).split(/\s+/).filter(Boolean);
  return tasks.flatMap((task): LibraryHit[] => {
    const all = plain([task.title, task.owner, task.lead, ...task.steps].join("\n"));
    if (!words.every((word) => all.includes(word))) return [];
    return [{ task, step: matchedStep(task, words) }];
  });
}

/** The section holding the most of the words the row doesn't already show. */
function matchedStep(task: LibraryTask, words: string[]): string | null {
  const row = plain(`${task.title}\n${task.owner}`);
  const unseen = words.filter((word) => !row.includes(word));
  let best: string | null = null;
  let most = 0;
  for (const step of task.steps) {
    const text = plain(step);
    const found = unseen.filter((word) => text.includes(word)).length;
    if (found > most) [best, most] = [step, found];
  }
  return best;
}

/** The hits under their groups, in the groups' order. A group id nobody listed comes last. */
export function groupLibrary(hits: LibraryHit[], groups: LibraryGroup[]): LibrarySection[] {
  const known = new Set(groups.map((group) => group.id));
  const strays = new Set(hits.map((hit) => hit.task.group).filter((id) => !known.has(id)));
  return [...groups, ...[...strays].map((id) => ({ id, label: id }))]
    .map((group) => ({ group, hits: hits.filter((hit) => hit.task.group === group.id) }))
    .filter((section) => section.hits.length > 0);
}
