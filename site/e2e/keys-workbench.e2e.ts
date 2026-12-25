import { expect, test, type Page } from "@playwright/test";

// The workbench's own keys: J and K step, A approves and goes on, F flags and takes the note, R
// replays. They work with focus in the frame and stay out of the way of a field (TSK-5119).
test.beforeEach(() => {
  test.skip(test.info().project.name !== "1280-light", "keyboard specs run at 1280 light only");
});
test.use({ actionTimeout: 3000 });

const verdictOf = (page: Page, slug: string) =>
  page.evaluate(
    (key) => JSON.parse(localStorage.getItem("ui-workbench") ?? "{}")[key]?.state as string,
    slug,
  );
const frameOf = (page: Page) => page.frameLocator("iframe");

async function open(page: Page, slug: string) {
  await page.goto(`/workbench?c=${slug}`);
  await expect(frameOf(page).locator("[data-frame-ready]")).toBeVisible();
}

test("J opens the first component from the map, and Back returns to it", async ({ page }) => {
  await page.goto("/workbench");
  await expect(page.getByRole("heading", { level: 1, name: /to review/ })).toBeVisible();
  await page.keyboard.press("j");
  await expect(page).toHaveURL(/\?c=colors$/);
  await page.goBack();
  await expect(page.getByRole("heading", { level: 1, name: /to review/ })).toBeVisible();
});

test("J and K step through the list", async ({ page }) => {
  await open(page, "button");
  await page.keyboard.press("j");
  await expect(page).toHaveURL(/\?c=button-group$/);
  await page.keyboard.press("k");
  await expect(page).toHaveURL(/\?c=button$/);
});

test("A approves and goes to the next", async ({ page }) => {
  await open(page, "button");
  await page.keyboard.press("a");
  await expect(page).toHaveURL(/\?c=button-group$/);
  expect(await verdictOf(page, "button")).toBe("approved");
});

test("F flags and takes the note, where letters are only letters", async ({ page }) => {
  await open(page, "button");
  await page.keyboard.press("f");
  const note = page.getByRole("textbox", { name: "Note" });
  await expect(note).toBeFocused();
  await page.keyboard.type("jar");
  await expect(note).toHaveValue("jar");
  await expect(page).toHaveURL(/\?c=button$/);
  expect(await verdictOf(page, "button")).toBe("flagged");
});

test("the keys work with focus inside the frame, and not in its fields", async ({ page }) => {
  await open(page, "button");
  await frameOf(page).getByRole("button", { name: "Primary" }).focus();
  await page.keyboard.press("j");
  await expect(page).toHaveURL(/\?c=button-group$/);

  await open(page, "input");
  const field = frameOf(page).getByRole("textbox").first();
  await field.focus();
  await page.keyboard.type("jar");
  await expect(field).toHaveValue(/jar$/);
  await expect(page).toHaveURL(/\?c=input$/);
});

test("R plays the component again from the start", async ({ page }) => {
  await open(page, "accordion");
  const frame = await page.locator("iframe").elementHandle();
  await page.keyboard.press("r");
  await expect.poll(() => frame?.evaluate((el) => el.isConnected)).toBe(false);
  await expect(frameOf(page).locator("[data-frame-ready]")).toBeVisible();
  await page.screenshot({ path: test.info().outputPath("workbench.png") });
});
