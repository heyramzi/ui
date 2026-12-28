import { expect, test } from "@playwright/test";

/*
 * The Customize panel under a docs page's preview, and the Recipes page: a setting reaches the
 * preview, the code and the clipboard, and a recipe's looks each carry their own code.
 */

test.beforeEach(() => {
  test.skip(test.info().project.name !== "1280-light", "recipes specs run at 1280 light only");
});
test.use({ actionTimeout: 3000, permissions: ["clipboard-read", "clipboard-write"] });

test("a setting changes the preview and the code, and Reset brings the demo back", async ({
  page,
}) => {
  await page.goto("/components/line-chart");
  const viewer = page.locator("section#line-chart");
  const panel = viewer.locator("[data-steady]");
  const stage = viewer.locator("[data-demo-stage]");
  await expect(stage.getByText("Signups").first()).toBeVisible();

  await panel.getByRole("switch", { name: "Show markers" }).click();
  await panel.getByRole("switch", { name: "Smooth" }).click();
  await expect(stage.getByText("Signups")).toHaveCount(0);

  await viewer.getByRole("radio", { name: "Code", exact: true }).click();
  await expect(viewer.locator("pre")).toContainText("showMarkers");
  await expect(viewer.locator("pre")).toContainText("smooth={false}");
  await panel.getByRole("button", { name: "Copy code" }).click();
  await expect(panel.getByRole("status")).toHaveText("Code copied");
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain("showMarkers");

  await panel.getByRole("button", { name: "Reset", exact: true }).click();
  await viewer.getByRole("radio", { name: "Preview", exact: true }).click();
  await expect(stage.getByText("Signups").first()).toBeVisible();
  await page.screenshot({ path: test.info().outputPath("customize.png") });
});

test("a panel in use stays where it is when the preview over it shrinks", async ({ page }) => {
  await page.goto("/components/button");
  const panel = page.locator("section#button [data-steady]");
  const loading = panel.getByRole("switch", { name: "Loading" });
  await loading.scrollIntoViewIfNeeded();
  const top = async () => (await loading.boundingBox())?.y ?? 0;
  const before = await top();
  await loading.click();
  await expect(page.locator("section#button [data-demo-stage]").getByText("Roles")).toHaveCount(0);
  await expect.poll(async () => Math.abs((await top()) - before)).toBeLessThan(2);
  await page.screenshot({ path: test.info().outputPath("steady.png") });
});

test("a recipe's looks each carry their own code and prompt", async ({ page }) => {
  // 16 charts take a moment: a click before they listen does nothing.
  await page.goto("/recipes", { waitUntil: "networkidle" });
  await page.getByRole("navigation", { name: "Chart types" }).getByText("Heatmap").click();
  await expect(page.locator("#heatmap")).toBeInViewport();

  const recipe = page.locator("div:has(> h3#revenue-against-target)");
  await recipe.getByRole("radio", { name: "Bar", exact: true }).click();
  await expect(recipe.getByText("4 of 11 months")).toBeVisible();
  await recipe.getByRole("radio", { name: "Code", exact: true }).click();
  await expect(recipe.locator("pre")).toContainText("BarChart");
  await recipe.getByRole("button", { name: "Copy prompt Bar for Revenue against target" }).click();
  // The first of two: the code block has its own.
  await expect(recipe.getByRole("status").first()).toHaveText("Prompt copied");
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain('Add the "Revenue against target" chart as the bar version');
  await page.screenshot({ path: test.info().outputPath("recipes.png") });
});
