/** A job somebody runs again and again. It has one owner, and one SOP once somebody writes it. */
export type LibraryTask = {
  id: string;
  title: string;
  /** Who runs it: a person or a role. */
  owner: string;
  /** One line: when the task starts, or what it leaves behind. */
  lead: string;
  /** The id of its `LibraryGroup`. */
  group: string;
  /** The SOP's section names, searched along with the title, the owner and the lead. */
  steps: string[];
  hasSop: boolean;
  /** The skill an agent runs for the same job. */
  skill?: string | null;
};

export type LibraryGroup = { id: string; label: string };

export type TaskLibraryLabels = {
  /** The list's name, for a screen reader. */
  list: string;
  search: string;
  searchPlaceholder: string;
  clearSearch: string;
  /** Read out after a search. */
  results: (count: number) => string;
  /** The row's extra line when the search found one of the SOP's sections. */
  matchedStep: (step: string) => string;
  noMatch: (query: string) => string;
  /** No tasks at all. */
  empty: string;
  /** Beside the list while nothing is open. */
  pick: string;
  noOwner: string;
  noSop: string;
  noSopHint: string;
  forPeople: string;
  sop: string;
  forAgents: string;
  /** The contents list of the open SOP. */
  contents: string;
  /** The way back to the list on a phone. */
  back: string;
};

export const DEFAULT_LIBRARY_LABELS: TaskLibraryLabels = {
  list: "Tasks",
  search: "Search the library",
  searchPlaceholder: "Search a task, an owner or a step",
  clearSearch: "Clear search",
  results: (count) => (count === 1 ? "1 task found" : `${count} tasks found`),
  matchedStep: (step) => `Step: ${step}`,
  noMatch: (query) => `No task matches "${query}"`,
  empty: "No tasks yet",
  pick: "Pick a task to read its SOP",
  noOwner: "No owner yet",
  noSop: "No SOP yet",
  noSopHint: "Write it once, so anyone can run this task.",
  forPeople: "For people",
  sop: "SOP",
  forAgents: "For agents",
  contents: "On this page",
  back: "All tasks",
};
