import { expect, test, type Page } from "@playwright/test";

/*
 * Bars under a line, the donut and the ring: the arrows read each part out, and a tap keeps the
 * tooltip until the next one.
 */

test.beforeEach(() => {
  test.skip(test.info().project.name !== "1280-light", "keyboard specs run at 1280 light only");
});
test.use({ actionTimeout: 3000 });

/** Focuses a plot and gives back the live region that reads out where the keys land. */
async function plotOf(page: Page, name: string) {
  const plot = page.getByRole("application", { name }).first();
  await plot.focus();
  await expect(plot).toBeFocused();
  return plot.locator("xpath=following-sibling::p[@aria-live='polite'][1]");
}

test("bars and their line read out as one row", async ({ page }) => {
  await page.goto("/components/bar-chart", { waitUntil: "networkidle" });
  const live = await plotOf(page, "Revenue and margin");
  await page.keyboard.press("ArrowRight");
  await expect(live).toHaveText("Jan: Revenue €18,200, Margin 22%");
});

for (const [slug, center] of [
  ["donut-chart", ".hr-donut-center-label"],
  ["ring-chart", ".hr-ring .label"],
]) {
  test(`the ${slug} names each part by keyboard`, async ({ page }) => {
    await page.goto(`/components/${slug}`, { waitUntil: "networkidle" });
    const plot = page.getByRole("application").first();
    const live = plot.locator("xpath=following-sibling::p[@aria-live='polite'][1]");
    const label = page.locator(center).first();
    const resting = await label.textContent();
    await plot.focus();
    await page.keyboard.press("ArrowRight");
    await expect(live).toHaveText(/Share of/);
    const first = await label.textContent();
    expect(first).not.toBe(resting);
    await page.keyboard.press("ArrowRight");
    await expect(label).not.toHaveText(first ?? "");
    await page.keyboard.press("Escape");
    await expect(label).toHaveText(resting ?? "");
  });
}

test.describe("on touch", () => {
  test.use({ hasTouch: true });

  for (const slug of ["area-chart", "line-chart", "bar-chart"]) {
    test(`a tap keeps the ${slug}'s tooltip until a tap elsewhere`, async ({ page }) => {
      await page.goto(`/components/${slug}`, { waitUntil: "networkidle" });
      const tooltip = page.locator(".lc-tooltip-container");
      const plot = page.getByRole("application").first();
      const box = await plot.boundingBox();
      if (!box) throw new Error(`${slug} has no plot`);
      await plot.tap({ position: { x: box.width * 0.4, y: box.height * 0.5 } });
      // WHY the wait: the hide this guards against comes a tick after the tap.
      await page.waitForTimeout(300);
      await expect(tooltip).toBeVisible();
      await page.getByRole("heading", { level: 1 }).tap();
      await expect(tooltip).toHaveCount(0);
    });
  }
});
