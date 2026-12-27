import { mount, unmount } from "svelte";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { Field } from "#src/ui/field/index.js";
import Card from "#src/ui/field/field-card.test.svelte";

let done = () => {};
afterEach(() => done());

const field = () => document.querySelector("[data-slot=field]");

describe("Field", () => {
  it("is a group on its own", () => {
    const app = mount(Field, { target: document.body });
    done = () => void unmount(app);
    expect(field()?.getAttribute("role")).toBe("group");
  });

  it("isn't a group inside a label, or Chrome gives the control no name", () => {
    const app = mount(Card, { target: document.body });
    done = () => void unmount(app);
    expect(field()?.hasAttribute("role")).toBe(false);
  });
});
