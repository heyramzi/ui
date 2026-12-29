import { expect, test, type Page } from "@playwright/test";

// Keyboard behaviour from the workload-view entry in src/lib/a11y-notes/work.ts (TSK-5279).
test.beforeEach(() => {
  test.skip(test.info().project.name !== "1280-light", "keyboard specs run at 1280 light only");
});
// At 1440 the docs stage is wide enough for the grid, with the tray folded beside it.
test.use({ actionTimeout: 3000, viewport: { width: 1440, height: 1100 } });

const TASK = "Reply to the accessibility audit";

const person = (page: Page, name: string) =>
  page.getByRole("region", { name: new RegExp(`^${name}`) });
const plan = (page: Page, title: string | RegExp) => page.getByRole("button", { name: title });

async function openPlanCard(page: Page) {
  await page.goto("/components/workload-view", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Show the tasks to plan" }).press("Enter");
  await plan(page, `Plan: ${TASK}`).press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
}

test("Enter on Plan puts a task on a day and moves on to the next one", async ({ page }) => {
  await openPlanCard(page);
  await page.getByRole("button", { name: /^Plan for/ }).press("Enter");
  await expect(person(page, "Tom Becker").getByRole("group", { name: TASK })).toBeVisible();
  await expect(page.getByText(`${TASK} planned for Tom Becker`)).toBeAttached();
  await expect(plan(page, /^Plan: Invoice for/)).toBeFocused();
  await page.screenshot({ path: test.info().outputPath("workload-planned.png") });
});

test("Escape closes the plan card and gives focus back to its button", async ({ page }) => {
  await openPlanCard(page);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(plan(page, `Plan: ${TASK}`)).toBeFocused();
});
