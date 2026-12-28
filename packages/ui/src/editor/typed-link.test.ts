import { describe, expect, it } from "vite-plus/test";
import { typedLink } from "#src/editor/safe-url.js";

describe("typedLink", () => {
  it.each([
    ["https://example.com/a", "https://example.com/a"],
    ["example.com", "https://example.com"],
    ["docs.example.com/start?x=1", "https://docs.example.com/start?x=1"],
    ["localhost:3000/a", null],
    ["example.com:8080", "https://example.com:8080"],
    ["me@example.com", "mailto:me@example.com"],
    ["/pricing", "/pricing"],
    ["#setup", "#setup"],
    ["", null],
    ["two words", null],
    ["javascript:alert(1)", null],
    ["java\tscript:alert(1)", null],
  ])("%s becomes %s", (typed, href) => {
    expect(typedLink(typed)).toBe(href);
  });
});
