import { expect, test, type Page } from "./ready.ts";

// The queue-rail entry in src/lib/a11y-notes: one fixed order, a search that filters the rail it
// sits in, and a stage filter the arrows move through (TSK-5421).
test.beforeEach(() => {
  test.skip(test.info().project.name !== "1280-light", "keyboard specs run at 1280 light only");
});

const PAGE = "/components/queue-rail";
// The first demo has the action, the search and the stages.
const search = (page: Page) => page.getByRole("textbox", { name: "Search quotes", exact: true });
const stages = (page: Page) => page.getByRole("group", { name: "Filter by status" });
const stage = (page: Page, name: string) => stages(page).getByRole("radio", { name });

test("Tab goes from the action to the search, the stages, then the rows", async ({ page }) => {
  await page.goto(PAGE);
  await page.getByRole("button", { name: "New quote" }).focus();
  await page.keyboard.press("Tab");
  await expect(search(page)).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(stages(page).locator(":focus")).toHaveCount(1);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: /^Brightwell Legal/ }).first()).toBeFocused();
});

test("the search stays in place when nothing matches", async ({ page }) => {
  await page.goto(PAGE);
  await search(page).fill("nobody");
  await expect(page.getByText("Try another name or another status.")).toBeVisible();
  await expect(search(page)).toBeFocused();
  await search(page).fill("");
  await expect(page.getByText("Try another name or another status.")).toBeHidden();
});

test("clearing the search from the empty message lands back in the search", async ({ page }) => {
  await page.goto(PAGE);
  await page.getByRole("button", { name: "Clear the search" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("textbox", { name: "Search clients" })).toBeFocused();
});

test("a stage lists its own rows", async ({ page }) => {
  await page.goto(PAGE);
  await stage(page, "Sent").focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Space");
  await expect(stage(page, "Won")).toBeChecked();
  await expect(page.getByRole("button", { name: /^Atelier Morel/ }).first()).toBeVisible();
});

test("the action opens its field above the search, and the new row shows", async ({ page }) => {
  await page.goto(PAGE);
  await page.getByRole("button", { name: "New quote" }).click();
  const client = page.getByRole("textbox", { name: "Client name" });
  await expect(client).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(search(page)).toBeFocused();
  await client.fill("Nora Studio");
  await page.keyboard.press("Enter");
  await expect(stage(page, "Draft")).toBeChecked();
  await expect(page.getByRole("button", { name: /^Nora Studio/ }).first()).toBeVisible();
  await test.info().attach("queue-rail", {
    body: await page.screenshot(),
    contentType: "image/png",
  });
});
