import { describe, expect, it } from "vite-plus/test";
import { markdownToTiptap, tiptapToMarkdown } from "#src/editor/markdown.js";
import { blocks } from "#src/editor/markdown-test-helpers.js";

// A business document is saved as Markdown, so what this bridge can't hold is lost on save.
const trip = (md: string) => tiptapToMarkdown(markdownToTiptap(md));

describe("what a saved document keeps", () => {
  it.each([
    ["an underline", "One <u>line</u> here"],
    ["a bold underline", "One **<u>line</u>** here"],
    ["an image", "![A photo](https://example.com/photo.png)"],
    ["an image with a title", '![A photo](https://example.com/photo.png "On site")'],
    ["an image whose address has brackets", "![](<https://example.com/a(b).png>)"],
    ["a checklist", "- [x] Ship it\n- [ ] Tell **Ana**"],
    ["a nested checklist", "- [ ] Ship it\n  - [x] Test it"],
    ["a list three levels deep", "- a\n  - b\n    - c\n      - d"],
    ["numbers under numbers", "1. a\n   1. b\n      - c"],
    ["a table", "| Task | Owner |\n| --- | --- |\n| Ship **it** | a \\| b |"],
  ])("%s", (_name, md) => {
    expect(trip(md)).toBe(md);
  });

  it("reads a checklist and a table as their own blocks", () => {
    const doc = markdownToTiptap("- [x] Done\n\n| A |\n| --- |\n| 1 |");
    expect(blocks(doc).map((node) => node.type)).toEqual(["taskList", "table"]);
    expect(blocks(doc)[0].content?.[0].attrs?.checked).toBe(true);
  });

  it("leaves a list with one plain item a list", () => {
    expect(blocks(markdownToTiptap("- [x] Done\n- Plain"))[0].type).toBe("bulletList");
  });

  it("leaves a typed tag as text", () => {
    const doc = {
      type: "doc",
      content: [{ type: "paragraph", content: [{ type: "text", text: "Write <u>a</u> or <u>" }] }],
    };
    const back = markdownToTiptap(tiptapToMarkdown(doc));
    const words = blocks(back)[0].content ?? [];
    expect(words.map((node) => node.text).join("")).toBe("Write <u>a</u> or <u>");
    expect(words.some((node) => node.marks)).toBe(false);
  });

  it("keeps a table whole when a cell holds a line break", () => {
    const cell = { type: "text", text: "a" };
    const md = tiptapToMarkdown({
      type: "doc",
      content: [
        {
          type: "table",
          content: [
            {
              type: "tableRow",
              content: [
                {
                  type: "tableHeader",
                  content: [{ type: "paragraph", content: [cell, { type: "hardBreak" }, cell] }],
                },
              ],
            },
          ],
        },
      ],
    });
    expect(md).toBe("| a a |\n| --- |");
  });
});
