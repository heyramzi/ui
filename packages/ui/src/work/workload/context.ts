import { createContext } from "svelte";
import type { WorkloadLabels, WorkloadTask } from "#src/work/workload/types.js";

/** What the grid, the days and the tray share. Read it live: every field is a getter. */
export type WorkloadContext = {
  readonly labels: WorkloadLabels;
  readonly locale: string;
  /** False on a read-only view: nothing drags and no task offers a plan. */
  readonly canPlan: boolean;
  /** The task being dragged. */
  readonly heldId: string | null;
  /** The last task that moved. Its row animates in and out, and a filter's rows don't. */
  readonly movedId: string | null;
  /** The task whose plan is open. */
  readonly planningId: string | null;
  readonly onSelect: ((taskId: string) => void) | undefined;
  lift: (event: DragEvent, task: WorkloadTask) => void;
  release: () => void;
  openPlan: (task: WorkloadTask, anchor: HTMLElement) => void;
};

export const [getWorkload, setWorkload] = createContext<WorkloadContext>();
