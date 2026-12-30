import { expect, test, type Locator, type Page } from "./ready.ts";

// Keyboard behaviour from the contact-sheet entry in src/lib/a11y-notes (TSK-5396).
// The first demo is the whole set, 7 slides.
test.beforeEach(() => {
  test.skip(test.info().project.name !== "1280-light", "keyboard specs run at 1280 light only");
});

const PAGE = "/components/contact-sheet";
const tile = (page: Page, n: number) =>
  page.getByRole("button", { name: `Open slide ${n}`, exact: true }).first();
const on = (viewer: Locator, n: number) =>
  expect(viewer.getByRole("status")).toHaveText(`Slide ${n} of 7`);

async function openAt(page: Page, n: number): Promise<Locator> {
  await page.goto(PAGE, { waitUntil: "networkidle" });
  await tile(page, n).focus();
  await page.keyboard.press("Enter");
  const viewer = page.getByRole("dialog");
  await on(viewer, n);
  return viewer;
}

test("the arrows, Home and End walk the slides and stop at the ends", async ({ page }) => {
  const viewer = await openAt(page, 3);
  for (const [key, n] of [
    ["ArrowRight", 4],
    ["ArrowLeft", 3],
    ["End", 7],
    ["ArrowRight", 7],
    ["Home", 1],
    ["ArrowLeft", 1],
  ] as const) {
    await page.keyboard.press(key);
    await on(viewer, n);
  }
  await expect(viewer.getByRole("img", { name: /slide 1$/ })).toBeInViewport({ ratio: 0.9 });
});

test("Tab stays in the viewer, and Esc lands on the slide seen last", async ({ page }) => {
  const viewer = await openAt(page, 1);
  await page.keyboard.press("End");
  await on(viewer, 7);
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press("Tab");
    await expect(viewer.locator(":focus")).toHaveCount(1);
  }
  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
  await expect(tile(page, 7)).toBeFocused();
});

test("Esc still closes the viewer after a slide is asked for again", async ({ page }) => {
  await page.goto(PAGE, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Open slide 2 Couldn't load", exact: true }).click();
  const viewer = page.getByRole("dialog");
  await viewer.getByRole("button", { name: "Try again" }).click();
  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
});

test("Download all saves one zip, and says so when a slide is missing", async ({ page }) => {
  await page.goto(PAGE, { waitUntil: "networkidle" });
  const button = page.getByRole("button", { name: "Download all" }).first();
  const saved = page.waitForEvent("download");
  await button.click();
  expect((await saved).suggestedFilename()).toBe("Write the brief before the call.zip");

  await page.route("**/demos/slides/4.webp", (route) => route.fulfill({ status: 500 }));
  await button.click();
  await expect(page.getByRole("button", { name: "Download failed, try again" })).toBeVisible();
  await test.info().attach("contact-sheet", {
    body: await page.screenshot(),
    contentType: "image/png",
  });
});
