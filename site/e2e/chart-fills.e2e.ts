import { expect, test, type Page } from "@playwright/test";

/* Chart fills, backdrops, the dashed tail and the pill that names the hovered x value. */

test.beforeEach(() => {
  test.skip(test.info().project.name !== "1280-light", "chart fill specs run at 1280 light only");
});
test.use({ actionTimeout: 3000 });

const open = (page: Page, slug: string) =>
  page.goto(`/components/${slug}`, { waitUntil: "networkidle" });

test("the line chart's fill follows its line through the dashed tail", async ({ page }) => {
  await open(page, "line-chart");
  const plot = page.getByRole("application", { name: "Signups this week" }).first();
  const fill = await plot.locator(".hr-line-area").first().getAttribute("d");
  const lines = plot.locator("path.lc-path:not(.lc-area-path)");
  // Signups draws a solid and a dashed copy of one curve, and the fill starts with that curve.
  for (const i of [0, 1]) {
    const line = await lines.nth(i).getAttribute("d");
    expect(line).toBeTruthy();
    expect(fill?.startsWith(line ?? "")).toBe(true);
  }
});

for (const { slug, name, labels } of [
  {
    slug: "line-chart",
    name: "Visits this week",
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  },
  {
    slug: "area-chart",
    name: "Revenue and cost",
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"],
  },
]) {
  test(`${slug}: the pill names the point under the pointer and stays in the plot`, async ({
    page,
  }) => {
    await open(page, slug);
    const plot = page.getByRole("application", { name }).first();
    await plot.scrollIntoViewIfNeeded();
    const box = await plot.boundingBox();
    if (!box) throw new Error("the plot has no box");
    // The plot area starts 48px in and ends 12px before the edge, one equal band per label.
    const left = box.x + 48;
    const band = (box.width - 60) / labels.length;
    const pill = plot.locator(".hr-axis-pill");
    for (const [i, label] of labels.entries()) {
      // Off centre on purpose: a neighbour's band edge is nearer here than this band's own.
      await page.mouse.move(left + band * (i + 0.8), box.y + box.height / 2);
      await expect(pill).toHaveText(label);
      const at = await pill.boundingBox();
      expect(at?.x).toBeGreaterThanOrEqual(left - 1);
      expect((at?.x ?? 0) + (at?.width ?? 0)).toBeLessThanOrEqual(left + band * labels.length + 1);
    }
    await expect(pill).toHaveAttribute("aria-hidden", "true");
  });
}

for (const slug of ["area-chart", "bar-chart", "ring-chart", "donut-chart"]) {
  test(`${slug}: every pattern has its own id, and every fill finds its pattern`, async ({
    page,
  }) => {
    await open(page, slug);
    const { ids, missing } = await page.evaluate(() => {
      const refs = [
        ...document.querySelectorAll("main svg [fill], main svg [stroke], main svg [style]"),
      ]
        .flatMap((el) => ["fill", "stroke", "style"].map((name) => el.getAttribute(name) ?? ""))
        .flatMap((value) => value.match(/url\(["']?#([^"')]+)/)?.[1] ?? []);
      return {
        ids: [...document.querySelectorAll("main pattern")].map((el) => el.id),
        missing: refs.filter((id) => !document.getElementById(id)),
      };
    });
    expect(ids.length).toBeGreaterThan(3);
    expect(new Set(ids).size).toBe(ids.length);
    expect(missing).toEqual([]);
  });
}
