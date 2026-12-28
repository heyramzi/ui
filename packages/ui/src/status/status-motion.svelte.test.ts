import { flushSync, mount, unmount } from "svelte";
import { describe, expect, it } from "vite-plus/test";
import StatusBadge from "#src/status/status-badge.svelte";
import StatusDot from "#src/status/status-dot.svelte";
import { defineStatuses } from "#src/status/define-statuses.js";

const statuses = defineStatuses({
  done: { label: "Done", tone: "success", variant: "completed" },
  open: { label: "Open", tone: "neutral" },
});

function render(start: (target: HTMLElement) => Record<string, unknown>) {
  const target = document.createElement("div");
  const app = start(target);
  flushSync();
  return { target, done: () => void unmount(app) };
}

// Callers passed `animate={false}` everywhere, because every list and menu popped its dots on opening.
describe("status motion", () => {
  it("draws a dot still, and moves it once its status changes", () => {
    const props = $state({ variant: "open" as "open" | "completed" });
    const arrived = render((target) =>
      mount(StatusDot, { target, props: { variant: "completed" } }),
    );
    expect(arrived.target.querySelector(".sd-pop")).toBeNull();
    arrived.done();

    const { target, done } = render((target) => mount(StatusDot, { target, props }));
    props.variant = "completed";
    flushSync();
    expect(target.querySelector(".sd-pop")).not.toBeNull();
    expect(target.querySelector(".sd-check")).not.toBeNull();
    done();
  });

  it("fades a badge's new word in, never its first one", () => {
    const props = $state({ statuses, status: "open" });
    const { target, done } = render((target) => mount(StatusBadge, { target, props }));
    expect(target.innerHTML).not.toContain("starting:opacity-0");
    props.status = "done";
    flushSync();
    expect(target.innerHTML).toContain("starting:opacity-0");
    expect(target.textContent?.trim()).toBe("Done");
    done();
  });
});
