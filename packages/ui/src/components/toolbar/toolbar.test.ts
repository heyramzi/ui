import { mount, tick, unmount } from "svelte";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { List, SquaresFour } from "phosphor-svelte";
import Toolbar from "#src/components/toolbar/toolbar.svelte";

const tabs = [
  { value: "all", label: "All", count: 12 },
  { value: "open", label: "Open", count: 4 },
];
const views = [
  { value: "list", label: "List", icon: List },
  { value: "grid", label: "Grid", icon: SquaresFour },
];

let target: HTMLElement;
let app: Record<string, unknown> | undefined;

function render(props: Record<string, unknown>) {
  target = document.createElement("div");
  document.body.append(target);
  app = mount(Toolbar, { target, props }) as Record<string, unknown>;
  return target;
}

afterEach(() => {
  if (app) void unmount(app);
  target?.remove();
  vi.restoreAllMocks();
  app = undefined;
});

describe("Toolbar", () => {
  // It draws ListPageShell's row (TSK-2309), so both fold the same way.
  it("is the list-page row: one line that never wraps, with a fold level", () => {
    const root = render({ search: "", tabs, tab: "all", views, view: "list" });
    const row = root.querySelector("[data-fold]");
    expect(row?.getAttribute("data-fold")).toBe("0");
    expect(row?.classList.contains("flex-nowrap")).toBe(true);
    expect(row?.classList.contains("flex-wrap")).toBe(false);
  });

  it("draws search, tabs and view once, wide, and names each", () => {
    const root = render({
      search: "",
      tabs,
      tab: "all",
      views,
      view: "list",
      searchLabel: "Find",
      tabsLabel: "Status",
      viewLabel: "Layout",
    });
    expect(root.querySelectorAll('input[aria-label="Find"]').length).toBe(1);
    expect(root.querySelector('[aria-label="Status"]')).not.toBeNull();
    expect(root.querySelector('[aria-label="Layout"]')).not.toBeNull();
  });

  it("marks the current tab and view as on", async () => {
    const root = render({ tabs, tab: "open", views, view: "grid" });
    await tick();
    const on = [...root.querySelectorAll('[data-state="on"]')].map((el) => el.textContent?.trim());
    expect(on.some((text) => text?.startsWith("Open"))).toBe(true);
    expect(on.some((text) => text?.startsWith("Grid"))).toBe(true);
  });

  it("leaves out what it isn't given", () => {
    const root = render({ tabs, tab: "all" });
    expect(root.querySelector("input")).toBeNull();
    expect(root.querySelector('[aria-label="View"]')).toBeNull();
    expect(root.querySelector('[aria-label="Show"]')).not.toBeNull();
  });

  it("folded, names what is searched on its button, and gives focus back to it", async () => {
    // Every probe reads wider than jsdom's 0px row, so it folds all the way.
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(
      new DOMRect(0, 0, 900, 28),
    );
    const root = render({ search: "harbour", searchLabel: "Find", tabs, tab: "all" });
    const button = await vi.waitFor(() => {
      const found = root.querySelector<HTMLElement>('button[aria-label="Find: harbour"]');
      if (!found) throw new Error("not folded yet");
      return found;
    });
    button.click();
    await tick();
    await tick();
    const field = root.querySelector<HTMLElement>("input");
    expect(document.activeElement).toBe(field);
    field?.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await tick();
    await tick();
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Find: harbour");
  });
});
