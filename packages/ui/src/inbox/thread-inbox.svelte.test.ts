import { flushSync, mount, tick, unmount } from "svelte";
import { describe, expect, it } from "vite-plus/test";
import ThreadInbox from "#src/inbox/thread-inbox.svelte";
import { DEFAULT_INBOX_LABELS, type InboxEntry } from "#src/inbox/types.js";

const ada = { kind: "user", name: "Ada" } as const;

function entry(id: string, subject: string, minute: number): InboxEntry {
  return {
    id,
    kind: "comment",
    subject: { type: "task", id: subject, title: `Task ${subject}` },
    actor: ada,
    at: `2026-10-22T10:${10 + minute}:00Z`,
    body: `Body ${id}`,
  };
}

function render() {
  const props = $state({
    entries: [entry("1", "a", 3), entry("2", "b", 2), entry("3", "c", 1)],
    onClear: () => {},
  });
  const target = document.createElement("div");
  document.body.appendChild(target);
  const app = mount(ThreadInbox, { target, props });
  flushSync();
  const buttons = () => [...target.querySelectorAll<HTMLButtonElement>("button")];
  buttons()
    .find((b) => b.textContent?.includes(DEFAULT_INBOX_LABELS.forInfo))
    ?.click();
  flushSync();
  return {
    props,
    title: () => target.querySelector("h2")?.textContent?.trim(),
    said: () => target.querySelector('[role="region"] > [role="status"]')?.textContent,
    button: (text: string) => buttons().find((b) => b.textContent?.trim() === text),
    done: () => {
      void unmount(app);
      target.remove();
    },
  };
}

async function settle() {
  flushSync();
  for (let i = 0; i < 4; i++) await tick();
  flushSync();
}

describe("ThreadInbox's open thread", () => {
  it("stays open when a message moves another thread to the top, and reads that one out", async () => {
    const { props, title, said, done } = render();
    expect(title()).toBe("Task a");
    props.entries = [...props.entries, entry("4", "c", 9)];
    await settle();
    expect(title()).toBe("Task a");
    expect(said()).toBe("Task c: Ada commented");
    done();
  });

  it("gives way to the thread below when it leaves", async () => {
    const { props, title, done } = render();
    props.entries = [...props.entries, entry("4", "b", 9)];
    await settle();
    // The order is b, a, c, with a still open.
    props.entries = props.entries.filter((one) => one.subject?.id !== "a");
    await settle();
    expect(title()).toBe("Task c");
    done();
  });

  it("keeps focus in the inbox when the host takes the last thread away", async () => {
    const { props, button, said, done } = render();
    button(DEFAULT_INBOX_LABELS.markRead)?.focus();
    props.entries = [];
    await settle();
    expect(document.activeElement?.getAttribute("role")).toBe("region");
    expect(said()).toBe(DEFAULT_INBOX_LABELS.empty);
    done();
  });
});
