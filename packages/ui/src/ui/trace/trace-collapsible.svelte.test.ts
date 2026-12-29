import { flushSync, mount, unmount } from "svelte";
import { describe, expect, it } from "vite-plus/test";
import { TraceCollapsible } from "#src/ui/trace/index.js";

describe("Trace.Collapsible running", () => {
  it("opens when the step starts, folds when it ends, and keeps a press in between", () => {
    const props = $state({ running: false, open: false });
    const target = document.createElement("div");
    const app = mount(TraceCollapsible, { target, props });
    flushSync();
    const state = () =>
      target.querySelector('[data-slot="trace-collapsible"]')?.getAttribute("data-state");
    const set = (next: Partial<typeof props>) => {
      Object.assign(props, next);
      flushSync();
    };
    expect(state()).toBe("closed");
    set({ running: true });
    expect(state()).toBe("open");
    set({ open: true });
    set({ open: false });
    expect(state()).toBe("closed");
    set({ running: false });
    expect(state()).toBe("closed");
    set({ running: true });
    expect(state()).toBe("open");
    set({ running: false });
    expect(state()).toBe("closed");
    void unmount(app);
  });
});
