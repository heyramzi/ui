import { createRawSnippet, flushSync, mount, unmount } from "svelte";
import type { Snippet } from "svelte";
import { describe, expect, it } from "vite-plus/test";
import SimpleField from "#src/ui/field/simple-field.svelte";

const input = createRawSnippet(() => ({ render: () => `<input id="email" />` }));

function render(props: { error?: string; description?: string; for?: string; children?: Snippet }) {
  const target = document.createElement("div");
  document.body.appendChild(target);
  const app = mount(SimpleField, {
    target,
    props: { label: "Email", for: "email", children: input, ...props },
  });
  flushSync();
  return {
    find: (selector: string) => {
      const found = target.querySelector(selector);
      if (!found) throw new Error(`no ${selector}`);
      return found;
    },
    done: () => {
      void unmount(app);
      target.remove();
    },
  };
}

describe("SimpleField", () => {
  it("links the error to its input and marks it invalid", () => {
    const { find, done } = render({ error: "Enter a valid email" });
    const control = find("input");
    const message = find("[data-slot=field-error]");
    expect(message.textContent).toContain("Enter a valid email");
    expect(message.getAttribute("role")).toBe("alert");
    expect(control.getAttribute("aria-describedby")).toBe(message.id);
    expect(control.getAttribute("aria-invalid")).toBe("true");
    done();
  });

  it("links the description when there is no error", () => {
    const { find, done } = render({ description: "We never share it" });
    const control = find("input");
    expect(control.getAttribute("aria-describedby")).toBe(find("[data-slot=field-description]").id);
    expect(control.hasAttribute("aria-invalid")).toBe(false);
    done();
  });

  it("treats an empty error as none, so the hint stays linked", () => {
    const { find, done } = render({ error: "", description: "We never share it" });
    expect(find("input").getAttribute("aria-describedby")).toBe(
      find("[data-slot=field-description]").id,
    );
    done();
  });

  it("names and describes the group when no single control owns the label", () => {
    const children = createRawSnippet(() => ({ render: () => `<p>A segmented track</p>` }));
    const { find, done } = render({ for: undefined, children, error: "Pick one" });
    const group = find("[role=group]");
    expect(group.getAttribute("aria-labelledby")).toBe(find("[data-slot=field-label]").id);
    expect(group.getAttribute("aria-describedby")).toBe(find("[data-slot=field-error]").id);
    expect(group.hasAttribute("aria-invalid")).toBe(false);
    done();
  });

  it("leaves the input alone when there is nothing to say", () => {
    const { find, done } = render({});
    expect(find("input").hasAttribute("aria-describedby")).toBe(false);
    done();
  });
});
