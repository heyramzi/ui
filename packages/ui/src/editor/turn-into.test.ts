import { afterEach, describe, expect, it } from "vite-plus/test";
import { Editor } from "@tiptap/core";
import { TextSelection } from "@tiptap/pm/state";
import { buildExtensions } from "#src/editor/extensions.js";
import { kindAt, turnInto, turnIntoKinds, type BlockKind } from "#src/editor/turn-into.js";

let editor: Editor | null = null;

afterEach(() => {
  editor?.destroy();
  editor = null;
});

function make(html: string, preset: "full" | "notes" = "full") {
  editor = new Editor({
    extensions: buildExtensions({ preset, placeholder: "", blockIds: false }),
    content: html,
  });
  return editor;
}

/** Selects from the first `from` to the end of the first `to`. */
function select(e: Editor, from: string, to = from) {
  let start = -1;
  let end = -1;
  e.state.doc.descendants((node, pos) => {
    if (!node.isText) return;
    if (start < 0 && node.text?.includes(from)) start = pos + node.text.indexOf(from);
    if (end < 0 && node.text?.includes(to)) end = pos + node.text.indexOf(to) + to.length;
  });
  e.view.dispatch(e.state.tr.setSelection(TextSelection.create(e.state.doc, start, end)));
}

/** The document without the empty line Tiptap keeps after a closing block. */
const html = (e: Editor) => e.getHTML().replace(/<p><\/p>$/, "");

const FORMS: [BlockKind, string][] = [
  ["text", "<p>alpha</p>"],
  ["heading1", "<h1>alpha</h1>"],
  ["heading3", "<h3>alpha</h3>"],
  ["bulletList", "<ul><li><p>alpha</p></li></ul>"],
  ["orderedList", "<ol><li><p>alpha</p></li></ol>"],
  ["quote", "<blockquote><p>alpha</p></blockquote>"],
  ["codeBlock", "<pre><code>alpha</code></pre>"],
];

describe("turnInto", () => {
  for (const [from, start] of FORMS) {
    for (const [to, end] of FORMS) {
      it(`turns ${from} into ${to}`, () => {
        const e = make(start);
        select(e, "alpha");
        turnInto(e, to);
        expect(html(e)).toBe(end);
        expect(kindAt(e.state.selection.$from)).toBe(to);
      });
    }
  }

  it("takes one item out of the middle of a list and leaves the rest", () => {
    const e = make("<ul><li><p>one</p></li><li><p>two</p></li><li><p>three</p></li></ul>");
    select(e, "two");
    turnInto(e, "heading2");
    expect(html(e)).toBe("<ul><li><p>one</p></li></ul><h2>two</h2><ul><li><p>three</p></li></ul>");
  });

  it("turns a nested list into plain lines", () => {
    const e = make("<ul><li><p>one</p><ul><li><p>two</p></li></ul></li><li><p>three</p></li></ul>");
    select(e, "one", "three");
    turnInto(e, "text");
    expect(html(e)).toBe("<p>one</p><p>two</p><p>three</p>");
  });

  it("makes one checklist of several lines, and undoes in one step", () => {
    const e = make("<p>one</p><h2>two</h2>");
    select(e, "one", "two");
    turnInto(e, "taskList");
    expect(e.state.doc.child(0).type.name).toBe("taskList");
    expect(e.state.doc.child(0).childCount).toBe(2);
    e.commands.undo();
    expect(html(e)).toBe("<p>one</p><h2>two</h2>");
  });

  it("keeps bold and links when a line becomes a heading", () => {
    const e = make('<p>a <strong>bold</strong> <a href="https://example.com">link</a></p>');
    select(e, "bold");
    turnInto(e, "heading1");
    expect(html(e)).toContain("<strong>bold</strong>");
    expect(html(e)).toContain('href="https://example.com"');
  });

  it("offers a checklist only where the document can hold one", () => {
    expect(turnIntoKinds(make("<p>a</p>"))).toContain("taskList");
    editor?.destroy();
    expect(turnIntoKinds(make("<p>a</p>", "notes"))).not.toContain("taskList");
  });
});
