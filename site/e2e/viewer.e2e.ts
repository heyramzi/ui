import { expect, test } from "@playwright/test";

/*
 * The viewer's one bar: Preview, Code and Prompt, a part's examples as variants, and a Copy prompt
 * button that names what it copies. Then a section's cards, which stand still until replayed.
 */

test.beforeEach(() => {
  test.skip(test.info().project.name !== "1280-light", "viewer specs run at 1280 light only");
});
test.use({ actionTimeout: 3000, permissions: ["clipboard-read", "clipboard-write"] });

test("a variant changes the preview, the prompt and what gets copied", async ({ page }) => {
  await page.goto("/components/button", { waitUntil: "networkidle" });
  const viewer = page.locator("section#button");
  await viewer.getByRole("radio", { name: "Sizes", exact: true }).click();
  await expect(viewer.locator("[data-demo-stage]").getByText("Large")).toBeVisible();

  await viewer.getByRole("radio", { name: "Prompt", exact: true }).click();
  await expect(viewer.locator("pre")).toContainText("# Button: Sizes");

  await viewer.getByRole("button", { name: "Copy prompt Sizes for Button" }).click();
  // The first of two: the Customize panel has its own.
  await expect(viewer.getByRole("status").first()).toHaveText("Prompt copied");
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toMatch(/^# Button: Sizes\n/);

  await viewer.getByRole("button", { name: "Replay" }).click();
  await expect(viewer.locator("[data-demo-stage]")).toBeVisible();
  await page.screenshot({ path: test.info().outputPath("viewer.png") });
});

test("a section's cards hold their loops until one is pointed at", async ({ page }) => {
  // The suite asks for reduced motion, where the beam never runs.
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/effects", { waitUntil: "networkidle" });
  const running = () =>
    page.evaluate(
      () =>
        [...document.querySelectorAll("main .hover-row")]
          .flatMap((card) => card.getAnimations({ subtree: true }))
          .filter((animation) => animation.effect?.getComputedTiming().endTime === Infinity)
          .filter((animation) => animation.playState === "running").length,
    );
  await expect.poll(running).toBe(0);
  await page.getByRole("button", { name: "Replay Border beam" }).hover();
  await expect.poll(running).toBeGreaterThan(0);
  await page.mouse.move(2, 2);
  await expect.poll(running).toBe(0);
  await page.screenshot({ path: test.info().outputPath("cards.png") });
});
