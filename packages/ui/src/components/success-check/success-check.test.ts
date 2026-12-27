import { mount, unmount } from "svelte";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { SuccessCheck } from "#src/components/success-check/index.js";

let done = () => {};
afterEach(() => done());

function render(props: { bare?: boolean; class?: string }) {
  const app = mount(SuccessCheck, { target: document.body, props });
  done = () => void unmount(app);
  const check = document.querySelector("[data-slot=success-check]");
  if (!check) throw new Error("SuccessCheck rendered nothing");
  return check;
}

describe("SuccessCheck", () => {
  it("draws a tick on a disc, and only the tick when bare", () => {
    expect(render({}).classList.contains("t-success-disc")).toBe(true);
    done();
    expect(render({ bare: true }).classList.contains("t-success-disc")).toBe(false);
  });

  it("gives way to the caller's size and colour, and stays out of a screen reader", () => {
    const check = render({ class: "size-16 text-primary" });
    expect(check.classList.contains("size-10")).toBe(false);
    expect(check.getAttribute("aria-hidden")).toBe("true");
  });
});
