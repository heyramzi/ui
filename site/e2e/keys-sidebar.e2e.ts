import { expect, test, type Page } from "@playwright/test";

// Keyboard behaviour from the sidebar entry in src/lib/a11y-notes.ts (TSK-2205, TSK-2310).
// The first demo folds to icons. Its open state is read from the cookie the provider writes on
// every change, which is the state an app reloads with.
test.beforeEach(() => {
  test.skip(test.info().project.name !== "1280-light", "keyboard specs run at 1280 light only");
});
test.use({ actionTimeout: 3000 });

const PAGE = "/components/sidebar";

async function sidebarCookie(page: Page): Promise<string | undefined> {
  const cookies = await page.context().cookies();
  return cookies.find((c) => c.name === "sidebar:state")?.value;
}

test.beforeEach(async ({ page }) => {
  await page.goto(PAGE, { waitUntil: "networkidle" });
  await expect(page.getByRole("button", { name: "Home" }).first()).toBeVisible();
});

for (const chord of ["Meta+b", "Control+b"]) {
  test(`${chord} toggles the sidebar from anywhere on the page`, async ({ page }) => {
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    expect(await sidebarCookie(page)).toBeUndefined();
    await page.keyboard.press(chord);
    await expect.poll(() => sidebarCookie(page)).toBe("false");
    await page.keyboard.press(chord);
    await expect.poll(() => sidebarCookie(page)).toBe("true");
  });
}

test("the shortcut leaves typing alone in a field", async ({ page }) => {
  // A plain field on the page, the way an app's form would sit beside the sidebar.
  await page.evaluate(() => {
    const field = document.createElement("input");
    field.setAttribute("aria-label", "Scratch field");
    document.querySelector("main")?.append(field);
  });
  const field = page.getByRole("textbox", { name: "Scratch field" });
  await field.focus();
  await page.keyboard.press("ControlOrMeta+b");
  await page.keyboard.press("Control+b");
  await expect(field).toBeFocused();
  expect(await sidebarCookie(page)).toBeUndefined();
});

test("the shortcut still works after a sidebar row is used", async ({ page }) => {
  const inbox = page.getByRole("button", { name: "Inbox" }).first();
  await inbox.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Inbox", level: 3 })).toBeVisible();
  await page.keyboard.press("ControlOrMeta+b");
  await expect.poll(() => sidebarCookie(page)).toBe("false");
  await expect(inbox).toBeFocused();
});

// A row's tooltip opened on focus, unseen, and took the first Escape.
test("one Escape closes the drawer and focus goes back to its button", async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 1000 });
  const trigger = page.getByRole("button", { name: "Toggle Sidebar" }).first();
  await trigger.focus();
  await page.keyboard.press("Enter");
  const drawer = page.getByRole("dialog", { name: "Sidebar" });
  await expect(drawer).toBeVisible();
  await page.screenshot({ path: test.info().outputPath("sidebar-drawer.png") });
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(trigger).toBeFocused();
});
