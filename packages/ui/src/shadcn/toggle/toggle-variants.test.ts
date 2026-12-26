import { expect, test } from "vite-plus/test";
import { cn } from "#src/lib/utils.js";
import { toggleVariants } from "#src/shadcn/toggle/toggle-variants.js";

test("a caller's on color replaces ours, in dark too", () => {
  const classes = cn(
    toggleVariants({ variant: "outline" }),
    "data-[state=on]:bg-primary data-[state=on]:border-primary",
  ).split(" ");
  // What still paints a pressed toggle: its on classes, and any dark one that isn't for off only.
  const painting = classes.filter(
    (c) => /:(bg|border)-/.test(c) && /data-\[state=on\]|^dark:/.test(c) && !c.includes("not-data"),
  );
  expect(painting).toEqual(["data-[state=on]:bg-primary", "data-[state=on]:border-primary"]);
});
