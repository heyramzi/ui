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
  // 30 recipes take a moment: a click before they listen does nothing.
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

test("the recipe search filters the page and its contents list, and clears", async ({ page }) => {
  await page.goto("/recipes", { waitUntil: "networkidle" });
  const search = page.getByRole("search");
  const field = search.getByRole("textbox", { name: "Search recipes" });
  const titles = page.locator("article h3").filter({ visible: true });
  const contents = page.getByRole("navigation", { name: "On this page" });
  const all = await titles.count();

  // The slash goes to this page's field, and the site search stays closed.
  await page.keyboard.press("/");
  await expect(field).toBeFocused();
  await expect(page.getByRole("dialog")).toHaveCount(0);

  await field.pressSequentially("treemap service");
  await expect(titles).toHaveText(["Revenue by service and client"]);
  await expect(search.getByRole("status")).toHaveText(`1 of ${all} recipes match`);
  await expect(contents.getByRole("link")).toHaveText([
    "Sankey and treemap",
    "Revenue by service and client",
  ]);
  await expect(page.locator("#heatmap")).toBeHidden();

  // A slash typed in the field is a letter.
  await field.fill("");
  await field.pressSequentially("in/out");
  await expect(field).toHaveValue("in/out");
  await expect(search.getByRole("status")).toHaveText("No recipe matches");
  await expect(titles).toHaveCount(0);
  await page.screenshot({ path: test.info().outputPath("search-empty.png") });
  await page.getByRole("button", { name: `Show all ${all} recipes` }).click();
  await expect(titles).toHaveCount(all);
  await expect(field).toBeFocused();
});
