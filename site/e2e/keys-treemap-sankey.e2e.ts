import { expect, test, type Page } from "@playwright/test";

/*
 * The treemap, the sankey and bars under a line: the arrows read each part out, a pointer dims what
 * isn't on its path, and a tap keeps the tooltip until the next one.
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

test("the treemap reads its tiles by keyboard", async ({ page }) => {
  await page.goto("/components/treemap-chart", { waitUntil: "networkidle" });
  const live = await plotOf(page, "Revenue");
  await page.keyboard.press("ArrowRight");
  await expect(live).toHaveText("Northwind, Retainers: Revenue $96,000, Share of total 21%");
  await page.keyboard.press("Escape");
  await expect(live).toHaveText("");
});

test("the sankey lights a node's path and dims the rest", async ({ page }) => {
  await page.goto("/components/sankey-chart", { waitUntil: "networkidle" });
  const chart = page.locator(".hr-sankey-chart").first();
  const live = await plotOf(page, "Where leads came from");
  await page.keyboard.press("ArrowRight");
  await expect(live).toHaveText("Referrals: Leads 64");
  // Referrals only go to a call, and Google Ads is on no path of theirs.
  await expect(chart.locator(".hr-sankey-label", { hasText: "Google Ads" })).toHaveClass(/dimmed/);
  await expect(chart.locator(".hr-sankey-label", { hasText: "Call" })).not.toHaveClass(/dimmed/);
  await page.keyboard.press("Escape");
  await expect(chart.locator(".dimmed")).toHaveCount(0);
});

test("bars and their line read out as one row", async ({ page }) => {
  await page.goto("/components/bar-chart", { waitUntil: "networkidle" });
  const live = await plotOf(page, "Revenue and margin");
  await page.keyboard.press("ArrowRight");
  await expect(live).toHaveText("Jan: Revenue $48,200, Margin 31%");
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

  for (const slug of [
    "treemap-chart",
    "sankey-chart",
    "area-chart",
    "line-chart",
    "bar-chart",
    "time-series-chart",
    "waterfall-chart",
    "heatmap-chart",
    "scatter-chart",
    "radar-chart",
    "radial-bar-chart",
  ]) {
    test(`a tap keeps the ${slug}'s tooltip until a tap elsewhere`, async ({ page }) => {
      await page.goto(`/components/${slug}`, { waitUntil: "networkidle" });
      const tooltip = page.locator(".lc-tooltip-container");
      const part = { "treemap-chart": ".hr-treemap-tile rect", "sankey-chart": ".hr-sankey-node" }[
        slug
      ];
      if (part) await page.locator(part).first().tap();
      else {
        const plot = page.getByRole("application").first();
        const box = await plot.boundingBox();
        if (!box) throw new Error(`${slug} has no plot`);
        await plot.tap({ position: { x: box.width * 0.4, y: box.height * 0.5 } });
      }
      // WHY the wait: the hide this guards against comes a tick after the tap.
      await page.waitForTimeout(300);
      await expect(tooltip).toBeVisible();
      await page.getByRole("heading", { level: 1 }).tap();
      await expect(tooltip).toHaveCount(0);
    });
  }
});
