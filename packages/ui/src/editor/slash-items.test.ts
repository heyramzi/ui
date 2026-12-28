import { afterEach, describe, expect, it } from "vite-plus/test";
import { Editor } from "@tiptap/core";
import { EDITOR_LABELS } from "#src/editor/editor-labels.js";
import { buildExtensions, type EditorPreset } from "#src/editor/extensions.js";
import { buildSlashItems, groupSlashItems } from "#src/editor/slash-items.js";
import { slashAt } from "#src/editor/slash-query.js";

let editor: Editor | null = null;

afterEach(() => {
  editor?.destroy();
  editor = null;
});

function make(content = "<p></p>", preset: EditorPreset = "full") {
  editor?.destroy();
  editor = new Editor({
    extensions: buildExtensions({ preset, placeholder: "", blockIds: false }),
    content,
  });
  return editor;
}

function items(query = "", preset: EditorPreset = "full", labels = EDITOR_LABELS) {
  const options = { preset, labels, insertImage: () => {}, insertYoutube: () => {} };
  return buildSlashItems(make("<p></p>", preset), query, options);
}

const labelsFor = (query: string) => items(query).map((item) => item.label);

describe("slash menu groups", () => {
  it("puts every command under its heading, in the order the arrows walk", () => {
    const all = items();
    const groups = groupSlashItems(all, EDITOR_LABELS);
    expect(groups.map((group) => group.label)).toEqual(["Basic", "Lists", "Media", "Advanced"]);
    expect(groups.flatMap((group) => group.items)).toEqual(all);
  });

  it("drops a heading that has nothing under it", () => {
    const notes = groupSlashItems(items("", "notes"), EDITOR_LABELS);
    expect(notes.map((group) => group.id)).toEqual(["basic", "lists", "advanced"]);
    expect(groupSlashItems(items("quote"), EDITOR_LABELS).map((group) => group.id)).toEqual([
      "basic",
    ]);
  });
});

describe("slash menu search", () => {
  it.each([
    ["head", ["Heading 1", "Heading 2", "Heading 3"]],
    ["h2", ["Heading 2"]],
    ["LIST", ["Bulleted list", "Numbered list", "Checklist"]],
    ["todo", ["Checklist"]],
    ["code bl", ["Code block"]],
    ["video", ["YouTube video"]],
    ["zzz", []],
  ])("%s finds %j", (query, found) => {
    expect(labelsFor(query)).toEqual(found);
  });

  it("finds a translated label without its accents, and still by its English name", () => {
    const french = { ...EDITOR_LABELS, orderedList: "Liste numérotée" };
    expect(items("numerotee", "full", french).map((item) => item.id)).toEqual(["orderedList"]);
    expect(items("numérotée", "full", french).map((item) => item.id)).toEqual(["orderedList"]);
    expect(items("ordered", "full", french).map((item) => item.id)).toEqual(["orderedList"]);
  });
});

describe("slashAt", () => {
  function typed(content: string) {
    const e = make(content);
    let end = 0;
    e.state.doc.descendants((node, pos) => {
      if (node.isText) end = pos + node.nodeSize;
    });
    e.commands.setTextSelection(end);
    return slashAt(e.state);
  }

  it("answers the query and where its slash is", () => {
    expect(typed("<p>hello /hea</p>")).toEqual({ query: "hea", from: 7 });
    expect(typed("<p>/numé</p>")).toEqual({ query: "numé", from: 1 });
  });

  it("stays out of code, where a slash is a path", () => {
    expect(typed("<pre><code>cd /usr</code></pre>")).toBeNull();
  });
});
