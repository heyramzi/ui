import { describe, expect, it } from "vite-plus/test";
import { progressToneClass } from "#src/ui/progress/tone.js";

describe("progressToneClass", () => {
  it("keeps the primary fill when no tone is given", () => {
    expect(progressToneClass()).toContain("--color-primary");
  });
  it("gives each tone its own fill", () => {
    expect(progressToneClass("success")).toContain("--color-success");
    expect(progressToneClass("destructive")).toContain("--color-destructive");
    expect(progressToneClass("accent")).toContain("--tone-accent");
  });
});
