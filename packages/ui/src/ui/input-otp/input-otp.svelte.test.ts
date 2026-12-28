import { flushSync, mount, tick, unmount } from "svelte";
import { afterEach, describe, expect, it } from "vite-plus/test";
import InputOTP from "#src/ui/input-otp/input-otp.svelte";

let done: () => void = () => {};
afterEach(() => done());

function render(start: {
  value: string;
  "aria-invalid"?: "true";
  success?: string;
  disabled?: boolean;
}) {
  const props = $state({ maxlength: 6, ...start });
  const target = document.createElement("div");
  document.body.append(target);
  const app = mount(InputOTP, { target, props });
  flushSync();
  done = () => {
    void unmount(app);
    target.remove();
  };
  const root = target.querySelector<HTMLElement>("[data-pin-input-root]");
  const input = target.querySelector("input");
  if (!root || !input) throw new Error("no field");
  return {
    root,
    input,
    /** Whether the change started a shake, whatever ran before it. */
    async shakes(change: () => void) {
      root.classList.remove("is-shaking");
      change();
      flushSync();
      await tick();
      return root.classList.contains("is-shaking");
    },
    props,
  };
}

describe("InputOTP", () => {
  it("shakes each time the code turns wrong, and not when the page opens", async () => {
    const { root, props, shakes } = render({ value: "", "aria-invalid": "true" });
    await tick();
    expect(root.classList.contains("is-shaking")).toBe(false);
    expect(await shakes(() => (props["aria-invalid"] = undefined))).toBe(false);
    expect(await shakes(() => (props["aria-invalid"] = "true"))).toBe(true);
  });

  it("shakes on a second wrong code when the first error never left", async () => {
    const { input, props, shakes } = render({ value: "", "aria-invalid": "true" });
    const type = (code: string) => {
      input.value = code;
      input.dispatchEvent(new Event("input", { bubbles: true }));
    };
    expect(await shakes(() => type("111111"))).toBe(false);
    expect(await shakes(() => (props.value = ""))).toBe(true);
    expect(await shakes(() => type("222222"))).toBe(false);
    expect(await shakes(() => type(""))).toBe(false);
  });

  it("says a right code and stops the typing", () => {
    const { root, input, props } = render({ value: "271828" });
    const status = root.querySelector("[role=status]");
    expect(status?.textContent).toBe("");
    props.success = "Code accepted";
    flushSync();
    expect(status?.textContent).toBe("Code accepted");
    expect(input.readOnly).toBe(true);
  });

  it("gives the focus back after a check, unless the person moved on", () => {
    const { input, props } = render({ value: "111111", disabled: false });
    const check = (meanwhile: () => void) => {
      input.focus();
      props.disabled = true;
      flushSync();
      // A browser drops the focus of a locked field. jsdom doesn't.
      input.blur();
      meanwhile();
      props.disabled = false;
      flushSync();
    };
    check(() => {});
    expect(document.activeElement).toBe(input);

    const link = document.createElement("button");
    document.body.append(link);
    check(() => link.focus());
    expect(document.activeElement).toBe(link);
    link.remove();
  });
});
