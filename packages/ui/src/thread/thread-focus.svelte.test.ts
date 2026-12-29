import { flushSync, mount, tick, unmount, type ComponentProps } from "svelte";
import { describe, expect, it } from "vite-plus/test";
import Thread from "#src/thread/thread.svelte";
import { DEFAULT_THREAD_LABELS, type ThreadComment } from "#src/thread/types.js";

const ada = { kind: "user", name: "Ada" } as const;

function comment(id: string, minute: number): ThreadComment {
  return { id, author: ada, body: `Body ${id}`, createdAt: `2026-10-22T10:0${minute}:00Z` };
}

function render(over: Partial<ComponentProps<typeof Thread>> = {}) {
  const props = $state({
    comments: [comment("a", 0), comment("b", 1), comment("c", 2)],
    canEdit: () => true,
    onPost: () => {},
    onEdit: () => {},
    onDelete: (gone: ThreadComment) => {
      props.comments = props.comments.filter((c) => c.id !== gone.id);
    },
    ...over,
  } as ComponentProps<typeof Thread>);
  const target = document.createElement("div");
  document.body.appendChild(target);
  const app = mount(Thread, { target, props });
  flushSync();
  const q = <E extends Element = HTMLElement>(selector: string) =>
    target.querySelector(selector) as E | null;
  return {
    props,
    said: () => q('[role="status"]')?.textContent,
    type: (selector: string, text: string) => {
      const box = q<HTMLTextAreaElement>(selector);
      if (!box) throw new Error(`no ${selector}`);
      box.value = text;
      box.dispatchEvent(new Event("input", { bubbles: true }));
      flushSync();
      box.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Enter", metaKey: true, bubbles: true }),
      );
    },
    q,
    press: (key: string) =>
      document.activeElement?.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true })),
    done: () => {
      void unmount(app);
      target.remove();
    },
  };
}

async function settle() {
  for (let i = 0; i < 4; i++) await tick();
  flushSync();
}

const { edit, cancel, save, reply } = DEFAULT_THREAD_LABELS;

describe("Thread focus", () => {
  it("moves focus into the edit box, and back to Edit on Esc, Cancel and Save", async () => {
    const { q, press, done } = render();
    const editOf = () => q(`[data-comment="b"] [aria-label="${edit}"]`);
    for (const close of ["Escape", cancel, save]) {
      editOf()?.click();
      await settle();
      expect(document.activeElement).toBe(q('[data-thread-edit-box="b"]'));
      if (close === "Escape") press("Escape");
      else
        [...document.querySelectorAll("button")]
          .find((b) => b.textContent?.trim() === close)
          ?.click();
      await settle();
      expect(q('[data-thread-edit-box="b"]')).toBeNull();
      expect(document.activeElement).toBe(editOf());
    }
    done();
  });

  it("closes a reply on Esc and puts focus back on its Reply button", async () => {
    const { q, press, done } = render();
    q('[data-thread-reply="a"]')?.click();
    await settle();
    expect(document.activeElement?.getAttribute("aria-label")).toBe(
      DEFAULT_THREAD_LABELS.replyPlaceholder,
    );
    press("Escape");
    await settle();
    expect(document.activeElement).toBe(q('[data-thread-reply="a"]'));
    expect(document.activeElement?.textContent?.trim()).toBe(reply);
    done();
  });

  it("moves focus to the next comment after a delete, then the one before", async () => {
    const { q, done } = render();
    q(`[data-comment="b"] [aria-label="${DEFAULT_THREAD_LABELS.delete}"]`)?.click();
    await settle();
    expect(document.activeElement).toBe(q('[data-comment="c"]'));
    q(`[data-comment="c"] [aria-label="${DEFAULT_THREAD_LABELS.delete}"]`)?.click();
    await settle();
    expect(document.activeElement).toBe(q('[data-comment="a"]'));
    done();
  });
});

describe("Thread writes", () => {
  it("keeps the words and says so when a comment or an edit fails", async () => {
    const { q, type, done } = render({ onPost: () => false, onEdit: async () => false });
    type("[data-thread-composer]", "Ship it");
    await settle();
    expect(q<HTMLTextAreaElement>("[data-thread-composer]")?.value).toBe("Ship it");
    expect(q('[role="alert"]')?.textContent).toContain(DEFAULT_THREAD_LABELS.failed);

    q(`[data-comment="b"] [aria-label="${edit}"]`)?.click();
    await settle();
    type('[data-thread-edit-box="b"]', "Better words");
    await settle();
    expect(q<HTMLTextAreaElement>('[data-thread-edit-box="b"]')?.value).toBe("Better words");
    expect(q('[data-comment="b"] [role="alert"]')).not.toBeNull();
    done();
  });

  it("reads out a comment that arrives, and none of the first ones", async () => {
    const { props, said, done } = render();
    await settle();
    expect(said()).toBe("");
    props.comments = [...props.comments, comment("d", 3)];
    flushSync();
    await settle();
    expect(said()).toBe("Ada: Body d");
    done();
  });

  it("stays quiet when a load ends", async () => {
    const { props, said, done } = render({ comments: [], loading: true });
    props.comments = [comment("a", 0)];
    props.loading = false;
    flushSync();
    await settle();
    expect(said()).toBe("");
    done();
  });
});
