/** Somebody a task can be planned on. */
export type WorkloadPerson = {
  id: string;
  name: string;
  avatarUrl?: string | null;
  /** Minutes they work in a week. Null means nobody set it, which isn't the same as 0. */
  capacityMinutes: number | null;
};

export type WorkloadTask = {
  id: string;
  title: string;
  /** Where the task comes from, usually its project. */
  context?: string;
  personId: string | null;
  estimateMinutes: number | null;
  /** The days it's planned on, with that day's share. Empty means it sits in the tray. */
  days: { date: string; minutes: number }[];
  overdue?: boolean;
  href?: string;
};

/** Where a task goes. `date` is the day it starts, or null for back in the tray. */
export type WorkloadPlan = { personId: string | null; date: string | null };

/** A sum of planned work, for a person's week or for one of their days. */
export type WorkloadLoad = {
  /** Tasks, each counted once however many days it spans. */
  count: number;
  /** How many of them have no estimate. */
  unestimated: number;
  /** Minutes, over the tasks that have an estimate. */
  minutes: number;
  capacity: number | null;
  /** Minutes past capacity, 0 when it fits or when capacity isn't set. */
  over: number;
  /** Minutes still free. Null when a missing estimate or capacity makes it a guess. */
  left: number | null;
};

export type WorkloadEntry = {
  task: WorkloadTask;
  /** That day's share, or null with no estimate. */
  minutes: number | null;
};

export type WorkloadCell = { date: string; entries: WorkloadEntry[]; load: WorkloadLoad };

export type WorkloadRow = {
  /** Null for the row of work nobody has. */
  person: WorkloadPerson | null;
  cells: WorkloadCell[];
  load: WorkloadLoad;
};

export type WorkloadLabels = {
  /** 150 to "2h 30m". */
  duration: (minutes: number) => string;
  /** The grid's name, and its side of the switch on a phone. */
  week: string;
  /** The tray's name, and its side of the switch on a phone. */
  tray: string;
  viewSwitch: string;
  person: string;
  day: string;
  today: string;
  unassigned: string;
  noPeople: string;
  load: (planned: string, capacity: string) => string;
  left: (amount: string) => string;
  over: (amount: string) => string;
  nothingPlanned: string;
  tasks: (count: number) => string;
  noEstimates: (count: number) => string;
  /** Follows a sum it isn't part of: "6h, 2 without an estimate". */
  unestimated: (count: number) => string;
  /** A person's hours on their own, when no estimate gives a sum to hold against them. */
  weekly: (hours: string) => string;
  dayMixed: (planned: string, unestimated: number) => string;
  freeDays: (days: string) => string;
  showDays: (name: string) => string;
  hideDays: (name: string) => string;
  more: (count: number) => string;
  less: string;
  share: (minutes: string, total: string) => string;
  setHours: string;
  hoursFor: (name: string) => string;
  hoursInvalid: string;
  hoursFailed: string;
  save: string;
  openTray: string;
  foldTray: string;
  search: string;
  everyone: string;
  overdue: string;
  needsDay: string;
  trayEmpty: string;
  noMatch: string;
  clear: string;
  noEstimate: string;
  plan: string;
  planTask: (title: string) => string;
  planOn: (day: string) => string;
  moveTo: (day: string) => string;
  unplan: string;
  planned: (title: string, person: string, day: string) => string;
  unplanned: (title: string) => string;
  failed: (title: string) => string;
  retry: string;
  dismiss: string;
};
