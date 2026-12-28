import { afterEach, describe, expect, it } from "vite-plus/test";
import { Editor } from "@tiptap/core";
import { buildExtensions, type EditorPreset } from "#src/editor/extensions.js";

let editor: Editor | null = null;

afterEach(() => {
  editor?.destroy();
  editor = null;
});

const text = (value: string, ...marks: object[]) =>
  marks.length ? { type: "text", text: value, marks } : { type: "text", text: value };
const line = (...content: object[]) => ({ type: "paragraph", content });
const link = {
  type: "link",
  attrs: {
    href: "https://example.com",
    target: "_blank",
    rel: "noopener noreferrer nofollow",
    class: null,
    title: null,
  },
};

/** A body as an app has it in its database, with every block and mark the preset holds. */
const NOTES = [
  { type: "heading", attrs: { level: 2 }, content: [text("Plan")] },
  line(
    text("Bold", { type: "bold" }),
    text(" and "),
    text("struck", { type: "strike" }),
    text(" and "),
    text("lined", { type: "underline" }),
    text(" and "),
    text("code", { type: "code" }),
    text(" and "),
    text("a link", link),
  ),
  { type: "bulletList", content: [{ type: "listItem", content: [line(text("one"))] }] },
  {
    type: "orderedList",
    attrs: { start: 3, type: null },
    content: [{ type: "listItem", content: [line(text("three"))] }],
  },
  { type: "blockquote", content: [line(text("said"))] },
  { type: "codeBlock", attrs: { language: "bash" }, content: [text("ls -la")] },
  { type: "horizontalRule" },
];
const FULL = [
  ...NOTES,
  {
    type: "taskList",
    content: [{ type: "taskItem", attrs: { checked: true }, content: [line(text("done"))] }],
  },
  {
    type: "image",
    attrs: {
      src: "https://example.com/a.png",
      alt: "A",
      title: null,
      width: null,
      height: null,
      align: "left",
    },
  },
  { type: "youtube", attrs: { videoId: "abc", title: "Demo", start: 12 } },
  { type: "cmsBlock", attrs: { blockType: "cta", data: { id: 4 } } },
];

describe("saved Tiptap JSON", () => {
  it.each<[EditorPreset, object[]]>([
    ["notes", NOTES],
    ["full", FULL],
  ])("opens in the %s editor and comes back the same", (preset, blocks) => {
    const saved = { type: "doc", content: [...blocks, line(text("The end."))] };
    editor = new Editor({
      extensions: buildExtensions({
        preset,
        placeholder: "",
        blockIds: false,
        anchors: { label: "Copy link" },
      }),
      content: structuredClone(saved),
    });
    expect(editor.getJSON()).toEqual(saved);
  });
});
