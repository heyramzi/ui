import { afterEach, describe, expect, it } from "vite-plus/test";
import { Editor } from "@tiptap/core";
import { NodeSelection } from "@tiptap/pm/state";
import {
  addBelow,
  blockAt,
  blockIndex,
  blockKind,
  deleteBlock,
  duplicateBlock,
  selectBlock,
} from "#src/editor/block-actions.js";
import { moveBlock } from "#src/editor/block-move.js";
import { buildExtensions } from "#src/editor/extensions.js";
import { turnInto } from "#src/editor/turn-into.js";

let editor: Editor | null = null;

afterEach(() => {
  editor?.destroy();
  editor = null;
});

function make(content: string | object, blockIds = false) {
  editor = new Editor({
    extensions: buildExtensions({ preset: "full", placeholder: "", blockIds }),
    content,
  });
  return editor;
}

const texts = (e: Editor) => e.state.doc.content.content.map((node) => node.textContent);
const caretText = (e: Editor) => e.state.selection.$from.parent.textContent;

describe("duplicateBlock", () => {
  it("puts a copy under the block, with the caret in the copy", () => {
    const e = make("<p>alpha</p><p>beta</p>");
    e.view.dispatch(duplicateBlock(e.state, 0));
    expect(texts(e)).toEqual(["alpha", "alpha", "beta"]);
    expect(blockIndex(e.state)).toBe(1);
  });

  it("gives the copy an id of its own", () => {
    const e = make("<p>alpha</p>", true);
    e.commands.insertContentAt(e.state.doc.content.size, "<p>beta</p>");
    e.view.dispatch(duplicateBlock(e.state, 0));
    const ids = e.state.doc.content.content.map((node) => node.attrs.id);
    expect(ids.every(Boolean)).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("copies an image with its settings", () => {
    const e = make('<img src="https://example.com/a.png" data-align="left"><p>after</p>');
    e.view.dispatch(duplicateBlock(e.state, 0));
    expect(e.state.doc.child(1).attrs).toEqual(e.state.doc.child(0).attrs);
    expect(e.state.doc.child(1).attrs.align).toBe("left");
  });
});

describe("deleteBlock", () => {
  it("takes the block out and leaves the caret in the next one", () => {
    const e = make("<p>alpha</p><p>beta</p><p>gamma</p>");
    e.view.dispatch(deleteBlock(e.state, 1));
    expect(texts(e)).toEqual(["alpha", "gamma"]);
    expect(caretText(e)).toBe("gamma");
  });

  it("puts the caret in the block above when the last one goes", () => {
    const e = make("<p>alpha</p><p>beta</p>");
    e.view.dispatch(deleteBlock(e.state, 1));
    expect(texts(e)).toEqual(["alpha"]);
    expect(caretText(e)).toBe("alpha");
  });

  it("leaves an empty line when the only block goes", () => {
    const e = make("<h1>alpha</h1>");
    // A heading keeps an empty line under it, so take that one out first.
    while (e.state.doc.childCount > 1) e.view.dispatch(deleteBlock(e.state, 1));
    e.view.dispatch(deleteBlock(e.state, 0));
    expect(e.state.doc.child(0).type.name).toBe("paragraph");
    expect(e.state.doc.textContent).toBe("");
  });
});

describe("addBelow", () => {
  it("adds an empty line under the block and goes to it", () => {
    const e = make("<p>alpha</p><p>beta</p>");
    e.view.dispatch(addBelow(e.state, 0));
    expect(texts(e)).toEqual(["alpha", "", "beta"]);
    expect(blockIndex(e.state)).toBe(1);
  });

  it("uses the block itself when it's already an empty line", () => {
    const e = make("<p>alpha</p><p></p><p>beta</p>");
    e.view.dispatch(addBelow(e.state, 1));
    expect(texts(e)).toEqual(["alpha", "", "beta"]);
    expect(blockIndex(e.state)).toBe(1);
  });
});

describe("the block menu", () => {
  it("turns a whole list into a quote, whatever line the caret was on", () => {
    const e = make("<ul><li><p>one</p></li><li><p>two</p></li></ul><p>after</p>");
    const tr = selectBlock(e.state, 0);
    if (!tr) throw new Error("expected a selection");
    e.view.dispatch(tr);
    turnInto(e, "quote");
    expect(e.getHTML()).toBe("<blockquote><p>one</p><p>two</p></blockquote><p>after</p>");
  });

  it("turns an empty line into a heading", () => {
    const e = make("<p></p><p>after</p>");
    const tr = selectBlock(e.state, 0);
    if (!tr) throw new Error("expected a selection");
    e.view.dispatch(tr);
    turnInto(e, "heading2");
    expect(e.state.doc.child(0).type.name).toBe("heading");
    expect(texts(e)).toEqual(["", "after"]);
  });

  it("offers no other kind for an image, a table or a divider", () => {
    const e = make(
      '<img src="https://example.com/a.png"><table><tr><td><p>a</p></td></tr></table><hr><p>b</p>',
    );
    expect(e.state.doc.content.content.slice(0, 4).map(blockKind)).toEqual([
      null,
      null,
      null,
      "text",
    ]);
  });

  it("moves a picture that is selected, and keeps it selected", () => {
    const e = make('<p>alpha</p><img src="https://example.com/a.png">');
    const image = blockAt(e.state.doc, 1);
    if (!image) throw new Error("expected an image");
    e.view.dispatch(e.state.tr.setSelection(NodeSelection.create(e.state.doc, image.pos)));
    const tr = moveBlock(e.state, -1);
    if (!tr) throw new Error("expected a move");
    e.view.dispatch(tr);
    expect(e.state.doc.child(0).type.name).toBe("image");
    expect(e.state.selection).toBeInstanceOf(NodeSelection);
  });
});
