import { expect, test } from "@playwright/test";

/*
 * The deck as the server sends it, so a reader never looks at an empty box while the script loads.
 * Not ready.ts's `test`, which waits for a page that has hydrated.
 */
test.use({ javaScriptEnabled: false });

test("a deck shows its first slide and its count before any script", async ({ page }) => {
  await page.goto("/components/slide-deck");
  const deck = page.getByRole("region", { name: "Quarterly review", exact: true });
  const slide = deck.locator('.slide[data-active="true"]');

  await expect(slide).toHaveCount(1);
  await expect(slide.getByText("Revenue grew 12% this quarter")).toBeVisible();
  await expect(deck.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "Slide 1 of 3");
  await expect(deck.getByRole("button", { name: "Next slide" })).not.toHaveAttribute(
    "aria-disabled",
  );

  // The slide fills its deck, which has the slide's own shape here.
  const [box, frame] = [await slide.boundingBox(), await deck.boundingBox()];
  expect(Math.abs((box?.width ?? 0) - (frame?.width ?? 1))).toBeLessThan(1);
  expect(Math.abs((box?.height ?? 0) - (frame?.height ?? 1))).toBeLessThan(1);
});
