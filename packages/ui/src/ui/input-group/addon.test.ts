import { mount, unmount } from "svelte";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import Reply from "#src/ui/input-group/addon.test.svelte";

let done = () => {};
afterEach(() => done());

function render() {
  const onclick = vi.fn();
  const app = mount(Reply, { target: document.body, props: { onclick } });
  done = () => void unmount(app);
  const click = (selector: string) => document.querySelector<HTMLElement>(selector)?.click();
  return { onclick, click, focused: () => document.activeElement?.tagName };
}

describe("InputGroupAddon", () => {
  it("puts the cursor in a textarea too, and still runs the caller's onclick", () => {
    const { onclick, click, focused } = render();
    click("[data-slot=input-group-addon]");
    expect(focused()).toBe("TEXTAREA");
    expect(onclick).toHaveBeenCalledOnce();
  });

  it("leaves focus alone when its button is clicked", () => {
    const { click, focused } = render();
    click("[data-slot=input-group-addon] button");
    expect(focused()).toBe("BODY");
  });
});
