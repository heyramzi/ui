import { createRawSnippet, flushSync, mount, unmount } from "svelte";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import PromptInput from "#src/ai/prompt-input/PromptInput.svelte";
import PromptInputSubmit, {
  type PromptInputStatus,
} from "#src/ai/prompt-input/PromptInputSubmit.svelte";
import PromptInputTextarea from "#src/ai/prompt-input/PromptInputTextarea.svelte";

function render(status: PromptInputStatus) {
  const form = document.createElement("form");
  const onSubmit = vi.fn((event: SubmitEvent) => event.preventDefault());
  form.addEventListener("submit", onSubmit);
  document.body.appendChild(form);
  const textarea = mount(PromptInputTextarea, { target: form, props: {} });
  const submit = mount(PromptInputSubmit, { target: form, props: { status } });
  flushSync();
  const field = form.querySelector("textarea");
  if (!field) throw new Error("PromptInputTextarea rendered no textarea");
  return {
    field,
    onSubmit,
    enter: () => field.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })),
    done: () => {
      void unmount(textarea);
      void unmount(submit);
      form.remove();
    },
  };
}

const errors: unknown[] = [];
const onError = (event: ErrorEvent) => {
  errors.push(event.error);
  event.preventDefault();
};

afterEach(() => {
  window.removeEventListener("error", onError);
  errors.length = 0;
});

describe("PromptInputTextarea size", () => {
  // 28 Dec 2026: the box lost its `drop:` on the way down, so an app's 16px text became 14px on a desktop.
  it("leaves the text size to the app at every width", () => {
    const target = document.createElement("div");
    const app = mount(PromptInputTextarea, { target, props: { class: "text-base" } });
    const names = [...(target.querySelector("textarea")?.classList ?? [])];
    expect(names).toContain("text-base");
    expect(names).not.toContain("md:text-sm");
    expect(names).not.toContain("text-sm");
    void unmount(app);
  });
});

describe("PromptInputTextarea Enter", () => {
  it("submits when ready", () => {
    const { onSubmit, enter, done } = render("ready");
    enter();
    expect(onSubmit).toHaveBeenCalledTimes(1);
    done();
  });

  // 10 Nov 2026: Enter mid-reply handed requestSubmit the Stop button, and it threw a TypeError.
  it("does nothing while a reply is generating", () => {
    window.addEventListener("error", onError);
    const { onSubmit, enter, done } = render("streaming");
    enter();
    expect(errors).toEqual([]);
    expect(onSubmit).not.toHaveBeenCalled();
    done();
  });

  // Safari ends the composition before the keydown, so only the key code says it's still the IME's.
  it("does nothing on the Enter that confirms a character", () => {
    const { field, onSubmit, done } = render("ready");
    field.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", keyCode: 229, bubbles: true, cancelable: true }),
    );
    expect(onSubmit).not.toHaveBeenCalled();
    done();
  });

  it("is named Message by default", () => {
    const { field, done } = render("ready");
    expect(field.getAttribute("aria-label")).toBe("Message");
    done();
  });
});

describe("PromptInput error", () => {
  it("marks the field wrong and describes it with the message", () => {
    const target = document.createElement("div");
    document.body.appendChild(target);
    const children = createRawSnippet(() => ({
      render: () => "<div></div>",
      setup: (node) => {
        const field = mount(PromptInputTextarea, { target: node, props: {} });
        return () => void unmount(field);
      },
    }));
    const props = $state<{ error: string | null; children: typeof children }>({
      error: "It wasn't sent.",
      children,
    });
    const app = mount(PromptInput, { target, props });
    flushSync();
    const field = target.querySelector("textarea");
    expect(field?.getAttribute("aria-invalid")).toBe("true");
    const described = field?.getAttribute("aria-describedby") ?? "";
    expect(document.getElementById(described)?.textContent?.trim()).toBe("It wasn't sent.");
    props.error = null;
    flushSync();
    expect(field?.hasAttribute("aria-invalid")).toBe(false);
    expect(field?.hasAttribute("aria-describedby")).toBe(false);
    void unmount(app);
    target.remove();
  });
});

describe("PromptInputSubmit", () => {
  it("hands the keyboard to the field when Stop leaves the box empty", () => {
    const form = document.createElement("form");
    document.body.appendChild(form);
    const textarea = mount(PromptInputTextarea, { target: form, props: {} });
    const props = $state({ status: "streaming" as PromptInputStatus, disabled: false });
    const submit = mount(PromptInputSubmit, { target: form, props });
    flushSync();
    const button = form.querySelector("button");
    button?.focus();
    vi.spyOn(button as HTMLButtonElement, "matches").mockReturnValue(true);
    props.status = "ready";
    props.disabled = true;
    flushSync();
    expect(document.activeElement).toBe(form.querySelector("textarea"));
    void unmount(textarea);
    void unmount(submit);
    form.remove();
  });
});
