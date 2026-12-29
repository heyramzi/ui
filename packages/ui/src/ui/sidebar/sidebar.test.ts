import { flushSync, mount, unmount } from "svelte";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import type { ComponentProps } from "svelte";
import Fixture from "#src/ui/sidebar/sidebar.test.svelte";

function renderProvider(root: ComponentProps<typeof Fixture> = {}) {
  const onOpenChange = vi.fn();
  const target = document.createElement("div");
  document.body.appendChild(target);
  const app = mount(Fixture, { target, props: { ...root, onOpenChange } });
  flushSync();
  const press = (key: string, from: EventTarget = document.body) => {
    from.dispatchEvent(new KeyboardEvent("keydown", { key, metaKey: true, bubbles: true }));
    flushSync();
  };
  return {
    target,
    onOpenChange,
    press,
    done: () => {
      void unmount(app);
      target.remove();
    },
  };
}

// 10 Nov 2026: Cmd+S toggled the sidebar and swallowed the browser's save, even mid-typing.
describe("Sidebar shortcut", () => {
  it("toggles on Cmd+B and leaves Cmd+S to the browser", () => {
    const { onOpenChange, press, done } = renderProvider();
    const save = new KeyboardEvent("keydown", { key: "s", metaKey: true, cancelable: true });
    window.dispatchEvent(save);
    expect(save.defaultPrevented).toBe(false);
    expect(onOpenChange).not.toHaveBeenCalled();
    press("b");
    expect(onOpenChange).toHaveBeenCalledWith(false);
    done();
  });

  it("leaves Cmd+B alone while typing in a field", () => {
    const { target, onOpenChange, press, done } = renderProvider();
    const input = document.createElement("input");
    const textarea = document.createElement("textarea");
    const editable = document.createElement("div");
    editable.setAttribute("contenteditable", "true");
    target.append(input, textarea, editable);
    for (const field of [input, textarea, editable]) press("b", field);
    expect(onOpenChange).not.toHaveBeenCalled();
    done();
  });
});

describe("SidebarTrigger", () => {
  it("reports whether the sidebar is open and which element it controls", () => {
    const { target, done } = renderProvider();
    const button = target.querySelector("button[data-slot=sidebar-trigger]");
    const root = target.querySelector("[data-slot=sidebar]");
    expect(root?.id).toBeTruthy();
    expect(button?.getAttribute("aria-controls")).toBe(root?.id);
    expect(button?.getAttribute("aria-expanded")).toBe("true");
    (button as HTMLButtonElement).click();
    flushSync();
    expect(button?.getAttribute("aria-expanded")).toBe("false");
    done();
  });
});

// 28 Dec 2026: the panel hid under 1024px and the drawer started under 768px, so between the two
// the trigger opened nothing.
describe("Sidebar on a tablet", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("is a drawer up to the width where the panel shows", () => {
    const WIDTH = 900;
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: WIDTH <= Number(/max-width: (\d+)px/.exec(query)?.[1] ?? 0),
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    const { target, onOpenChange, done } = renderProvider();
    target.querySelector<HTMLElement>("[data-slot=sidebar-trigger]")?.click();
    flushSync();
    expect(document.querySelector("[data-slot=sidebar][data-mobile=true]")).not.toBeNull();
    expect(onOpenChange).not.toHaveBeenCalled();
    done();
  });
});

describe("Sidebar that never folds", () => {
  it("tells the inset which variant it stands beside", () => {
    const { target, done } = renderProvider({ collapsible: "none", variant: "inset" });
    const root = target.querySelector("[data-slot=sidebar]");
    expect(root?.getAttribute("data-variant")).toBe("inset");
    expect(root?.classList.contains("peer")).toBe(true);
    done();
  });
});

describe("Sidebar rows", () => {
  it("say which page is the current one, and only that one", () => {
    const { target, done } = renderProvider();
    const rows = [...target.querySelectorAll("[data-sidebar=menu-button]")];
    expect(rows.map((row) => row.getAttribute("aria-current"))).toEqual(["page", null]);
    done();
  });
});
