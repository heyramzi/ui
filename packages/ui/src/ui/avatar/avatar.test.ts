import { flushSync, mount, unmount, type ComponentProps } from "svelte";
import { describe, expect, it } from "vite-plus/test";
import { Avatar } from "#src/ui/avatar/index.js";

function render(props: ComponentProps<typeof Avatar>) {
  const target = document.createElement("div");
  const app = mount(Avatar, { target, props });
  flushSync();
  const root = target.querySelector<HTMLElement>('[data-slot="avatar"]');
  if (!root) throw new Error("no avatar");
  return { root, done: () => void unmount(app) };
}

describe("Avatar from a name", () => {
  it("draws the file alone, with no letter under it, hidden from a reader", () => {
    const { root, done } = render({ name: "Atelier Morel", src: "/a.svg", shape: "square" });
    expect(root.querySelector("img")?.getAttribute("src")).toBe("/a.svg");
    expect(root.textContent?.trim()).toBe("");
    expect(root.getAttribute("aria-hidden")).toBe("true");
    done();
  });

  it("falls back to letters when the file breaks: one for a logo, two for a person", () => {
    const logo = render({ name: "Atelier Morel", src: "/gone.svg", shape: "square" });
    logo.root.querySelector("img")?.dispatchEvent(new Event("error"));
    flushSync();
    expect(logo.root.querySelector("img")).toBeNull();
    expect(logo.root.textContent?.trim()).toBe("A");
    logo.done();
    const person = render({ name: "Ana Okafor" });
    expect(person.root.textContent?.trim()).toBe("AO");
    person.done();
    const small = render({ name: "Ana Okafor", size: "2xs" });
    expect(small.root.textContent?.trim()).toBe("A");
    small.done();
  });
});
