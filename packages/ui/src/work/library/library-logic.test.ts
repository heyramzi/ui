import { describe, expect, it } from "vite-plus/test";
import { groupLibrary, searchLibrary } from "#src/work/library/library-logic.js";
import type { LibraryTask } from "#src/work/library/library-types.js";

const task = (id: string, over: Partial<LibraryTask> = {}): LibraryTask => ({
  id,
  title: id,
  owner: "Video editor",
  lead: "",
  group: "content",
  steps: [],
  hasSop: true,
  ...over,
});

const tasks = [
  task("cut", {
    title: "Cut a long video",
    lead: "A cut that is ready to deliver.",
    steps: ["Before you start", "The asset library", "Done when"],
  }),
  task("close", {
    title: "Clôture du projet",
    owner: "Project lead",
    group: "delivery",
    steps: ["Transfer the files"],
  }),
];

const found = (query: string) => searchLibrary(tasks, query).map((hit) => hit.task.id);

describe("searchLibrary", () => {
  it("keeps every task when the query is blank", () => {
    expect(found("  ")).toEqual(["cut", "close"]);
  });

  it("looks in the title, the owner, the lead and the steps", () => {
    expect(found("long video")).toEqual(["cut"]);
    expect(found("project lead")).toEqual(["close"]);
    expect(found("deliver")).toEqual(["cut"]);
    expect(found("transfer")).toEqual(["close"]);
    expect(found("invoice")).toEqual([]);
  });

  it("needs every word, and they can come from different fields", () => {
    expect(found("cut asset")).toEqual(["cut"]);
    expect(found("cut transfer")).toEqual([]);
  });

  it("ignores case and accents", () => {
    expect(found("CLOTURE")).toEqual(["close"]);
  });

  it("names the step that matched, only when the row doesn't show the match", () => {
    expect(searchLibrary(tasks, "cut asset")[0].step).toBe("The asset library");
    expect(searchLibrary(tasks, "video")[0].step).toBe(null);
    expect(searchLibrary(tasks, "ready")[0].step).toBe(null);
  });
});

describe("groupLibrary", () => {
  it("follows the groups' order and drops the empty ones", () => {
    const groups = [
      { id: "delivery", label: "Client delivery" },
      { id: "engineering", label: "Engineering" },
      { id: "content", label: "Content" },
    ];
    const sections = groupLibrary(searchLibrary(tasks, ""), groups);
    expect(sections.map((section) => section.group.id)).toEqual(["delivery", "content"]);
  });

  it("puts a task whose group isn't listed at the end", () => {
    const sections = groupLibrary(searchLibrary(tasks, ""), [{ id: "content", label: "Content" }]);
    expect(sections.map((section) => section.group.label)).toEqual(["Content", "delivery"]);
  });
});
