import { test as base } from "@playwright/test";

export { expect, type Locator, type Page } from "@playwright/test";

/*
 * `test` whose page.goto waits until the root layout has mounted. A quiet network doesn't mean the
 * page listens yet: on a slow runner a "/" pressed before that was lost (run 52549583362).
 */
export const test = base.extend({
  page: async ({ page }, use) => {
    const goto = page.goto.bind(page);
    page.goto = async (url, options) => {
      const response = await goto(url, options);
      if (response?.ok()) {
        // /blocks and /components mount every demo and passed 15 s on CI's shared CPU (run 52553295730).
        await page.locator("html[data-hydrated]").waitFor({ state: "attached", timeout: 60_000 });
      }
      return response;
    };
    await use(page);
  },
});
