import { createRawSnippet, flushSync, mount, unmount } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import Button from "#src/ui/button/button.svelte";

const children = createRawSnippet(() => ({ render: () => `<b>Save</b>` }));

let done: () => void = () => {};

function find(root: Element, selector: string): HTMLElement {
  const found = root.querySelector<HTMLElement>(selector);
  if (!found) throw new Error(`no ${selector}`);
  return found;
}

function render(loading: boolean | undefined) {
  const onclick = vi.fn();
  const props = $state({ loading, onclick, children });
  const target = document.createElement("div");
  document.body.append(target);
  const app = mount(Button, { target, props });
  flushSync();
  done = () => {
    void unmount(app);
    target.remove();
  };
  const button = find(target, "button");
  return {
    button,
    onclick,
    set(next: boolean) {
      props.loading = next;
      flushSync();
    },
    wait(ms: number) {
      vi.advanceTimersByTime(ms);
      flushSync();
    },
    // The label goes as the spinner comes, so its class is the one thing both turn on.
    spins: () => find(button, "[data-slot=button-label]").classList.contains("opacity-0"),
  };
}

describe("Button loading", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    done();
    vi.useRealTimers();
  });

  it("shows no spinner for work under 300 ms", () => {
    const b = render(false);
    b.set(true);
    b.wait(299);
    expect(b.spins()).toBe(false);
    b.set(false);
    b.wait(2000);
    expect(b.spins()).toBe(false);
    expect(b.button.hasAttribute("aria-busy")).toBe(false);
  });

  it("holds a spinner that showed for 500 ms, busy to the end", () => {
    const b = render(false);
    b.set(true);
    b.wait(300);
    expect(b.spins()).toBe(true);
    b.wait(50);
    b.set(false);
    b.wait(449);
    expect(b.spins()).toBe(true);
    expect(b.button.getAttribute("aria-busy")).toBe("true");
    b.wait(1);
    expect(b.spins()).toBe(false);
    expect(b.button.hasAttribute("aria-busy")).toBe(false);
  });

  it("keeps the spinner when work starts again during the hold", () => {
    const b = render(false);
    b.set(true);
    b.wait(300);
    b.set(false);
    b.wait(100);
    b.set(true);
    b.wait(2000);
    expect(b.spins()).toBe(true);
  });

  it("ignores clicks from the first moment, a submit included, then takes them again", () => {
    const b = render(false);
    b.button.click();
    expect(b.onclick).toHaveBeenCalledTimes(1);
    b.set(true);
    const click = new MouseEvent("click", { bubbles: true, cancelable: true });
    b.button.dispatchEvent(click);
    expect(b.onclick).toHaveBeenCalledTimes(1);
    expect(click.defaultPrevented).toBe(true);
    b.set(false);
    b.button.click();
    expect(b.onclick).toHaveBeenCalledTimes(2);
  });

  it("draws a button with no loading prop as before", () => {
    const b = render(undefined);
    expect(b.button.innerHTML).not.toContain("data-slot");
    expect(b.button.hasAttribute("aria-busy")).toBe(false);
  });
});
