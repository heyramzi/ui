import approved from "#lib/workbench/approved.json";
import { appsOf, plural } from "#lib/workbench/kit.js";
import type { AtlasItem } from "#lib/workbench/types.js";

export type Verdict = {
  state: "approved" | "flagged";
  note: string;
  /** The component's hash when it was judged. */
  hash: string;
  /** How the stage was set, such as "390 px, dark, 10% speed". */
  seen: string;
};

/** `changed` is a verdict given to older code, so the component is to review again. */
export type State = "unreviewed" | "approved" | "flagged" | "changed";

const KEY = "ui-workbench";
/** The approvals from `approved.json` this browser already took, so undoing one here sticks. */
const TAKEN_KEY = "ui-workbench-taken";

/** What a session has to know before it drops the component. */
function appsLine(item: AtlasItem): string[] {
  const apps = appsOf(item);
  if (apps === undefined) return [];
  return [`Apps: ${apps ? `used by ${plural(apps, "app")}` : "no app uses this"}`];
}

/** One person's verdicts, kept in this browser. */
export class Verdicts {
  #all = $state<Record<string, Verdict>>({});

  /** Call on mount: the page is prerendered, where there's no storage. */
  load() {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "{}");
      if (saved && typeof saved === "object") this.#all = saved as Record<string, Verdict>;
      this.#takeApproved();
    } catch {
      /* Storage can be blocked or hold an old shape. Start empty. */
    }
  }

  /** Adds the approvals given in chat (`site/scripts/approve.ts`), each one once. */
  #takeApproved() {
    const given: Record<string, string> = approved;
    const taken = JSON.parse(localStorage.getItem(TAKEN_KEY) ?? "{}") as Record<string, string>;
    const fresh = Object.entries(given).filter(([slug, hash]) => taken[slug] !== hash);
    if (!fresh.length) return;
    for (const [slug, hash] of fresh) {
      this.#all[slug] = { state: "approved", note: "", hash, seen: "approved in chat" };
    }
    localStorage.setItem(TAKEN_KEY, JSON.stringify({ ...taken, ...Object.fromEntries(fresh) }));
    this.#save();
  }

  of = (slug: string): Verdict | undefined => this.#all[slug];

  stateOf(item: AtlasItem): State {
    const verdict = this.#all[item.slug];
    if (!verdict) return "unreviewed";
    // A flag stands until its fix lands, and the fix is what changes the code.
    return verdict.hash === item.hash ? verdict.state : "changed";
  }

  set(item: AtlasItem, state: Verdict["state"], note: string, seen: string) {
    this.#all[item.slug] = { state, note: note.trim(), hash: item.hash, seen };
    this.#save();
  }

  clear(slug: string) {
    delete this.#all[slug];
    this.#save();
  }

  #save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(this.#all));
    } catch {
      /* Blocked storage: the verdict lasts until the tab closes. */
    }
  }

  /** Every flagged component as text a Claude session can fix from. */
  toMarkdown(items: AtlasItem[], version: string): string {
    const flagged = items.filter((item) => this.stateOf(item) === "flagged");
    const blocks = flagged.map((item) => {
      const { note, seen } = this.#all[item.slug];
      const breaks = item.findings.map((f) => `- ${f.rule} at ${f.file}:${f.line}`);
      return [
        `## ${item.slug}`,
        `Note: ${note || "No note. Audit it whole."}`,
        `Seen at: ${seen}`,
        `Layer: ${item.layer}`,
        `File: ${item.files[0]}`,
        `Used by: ${item.usedBy.join(", ") || "no other component"}`,
        ...appsLine(item),
        ...(breaks.length ? ["Rules it breaks:", ...breaks] : []),
      ].join("\n");
    });
    return [
      `# UI workbench notes, @heyramzi/ui ${version}`,
      "Fix each one with the ui-design skill, in `references/kit-audit.md`.",
      "A note that says to drop a component means delete it: its files, its exports and its demo page. Keep any file another component uses. Run `node site/scripts/usage.ts --list` first, and keep the component if an app uses it by now.",
      ...blocks,
    ].join("\n\n");
  }
}
