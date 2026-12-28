import { flushSync, mount, unmount } from "svelte";
import { afterEach, describe, expect, it } from "vite-plus/test";
import type { ConfirmationKind } from "#src/ai/confirmation/index.js";
import Actions from "#src/ai/confirmation/confirmation-actions.test.svelte";

let clean: (() => void) | undefined;
afterEach(() => clean?.());

function render(kind: ConfirmationKind, executing = false) {
  const target = document.createElement("div");
  document.body.appendChild(target);
  const props = $state({ kind, executing });
  const app = mount(Actions, { target, props });
  flushSync();
  clean = () => {
    void unmount(app);
    target.remove();
  };
  const busy = () =>
    [...target.querySelectorAll("button")]
      .filter((button) => button.getAttribute("aria-busy") === "true")
      .map((button) => button.textContent?.trim());
  return { target, props, busy };
}

describe("ConfirmationAction", () => {
  // A pressed "Decline" once put the spinner on "Approve", the only filled button.
  it("spins the action that was pressed", () => {
    const { target, props, busy } = render("requested");
    target.querySelectorAll("button")[1]?.click();
    props.executing = true;
    flushSync();
    expect(busy()).toEqual(["Archive"]);
  });

  it("spins the main one when no press started it", () => {
    expect(render("requested", true).busy()).toEqual(["Delete"]);
  });

  it("stays after a failure, so there's a way to try again", () => {
    expect(render("failed").target.querySelectorAll("button")).toHaveLength(2);
    clean?.();
    expect(render("accepted").target.querySelectorAll("button")).toHaveLength(0);
  });
});

describe("ConfirmationTitle", () => {
  it("names the box", () => {
    const section = render("requested").target.querySelector("section");
    const title = document.getElementById(section?.getAttribute("aria-labelledby") ?? "");
    expect(title?.textContent).toBe("Delete 3 views?");
  });
});
