import { flushSync, mount, tick, unmount } from "svelte";
import { describe, expect, it, vi } from "vite-plus/test";
import WorkloadView from "#src/work/workload/workload-view.svelte";
import type { WorkloadPlan, WorkloadTask } from "#src/work/workload/types.js";

const days = ["2026-10-19", "2026-10-20"];
const tasks: WorkloadTask[] = [
  { id: "a", title: "Homepage copy", personId: "ana", estimateMinutes: null, days: [] },
];

function render(onPlan?: (id: string, plan: WorkloadPlan) => Promise<void>) {
  const target = document.createElement("div");
  document.body.appendChild(target);
  const people = [{ id: "ana", name: "Ana", capacityMinutes: null }];
  const app = mount(WorkloadView, { target, props: { people, tasks, days, onPlan } });
  flushSync();
  return {
    target,
    done: () => {
      void unmount(app);
      target.remove();
    },
  };
}

function drop(target: HTMLElement, day: string) {
  const item = target.querySelector<HTMLElement>("[data-workload-tray] [data-workload-item]");
  const cell = target.querySelector<HTMLElement>(`[data-workload-day="${day}"]`);
  item?.dispatchEvent(new Event("dragstart", { bubbles: true }));
  vi.advanceTimersByTime(50);
  cell?.dispatchEvent(new Event("dragover", { bubbles: true, cancelable: true }));
  cell?.dispatchEvent(new Event("drop", { bubbles: true, cancelable: true }));
  flushSync();
}

describe("WorkloadView", () => {
  it("shows a dropped task at once, and puts it back when the save fails", async () => {
    vi.useFakeTimers({ toFake: ["requestAnimationFrame", "setTimeout"] });
    let fail = () => {};
    const onPlan = vi.fn(
      () => new Promise<void>((_, reject) => (fail = () => reject(new Error("offline")))),
    );
    const { target, done } = render(onPlan);
    const planned = () => target.querySelector(`[data-workload-day] [data-workload-item="a"]`);

    drop(target, days[1]);
    expect(onPlan).toHaveBeenCalledWith("a", { personId: "ana", date: days[1] });
    expect(planned()).not.toBeNull();

    fail();
    for (let i = 0; i < 4; i++) await tick();
    flushSync();
    expect(target.querySelector('[role="alert"]')?.textContent).toContain("Homepage copy");
    expect(target.querySelector('[data-workload-tray] [data-workload-item="a"]')).not.toBeNull();
    done();
    vi.useRealTimers();
  });

  it("offers no plan and no drag without onPlan", () => {
    const { target, done } = render();
    expect(target.querySelector("[data-workload-plan]")).toBeNull();
    expect(target.querySelector("[draggable=true]")).toBeNull();
    done();
  });
});
