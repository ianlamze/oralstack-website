import { expect, test } from "@playwright/test";

const secondaryPaths = [
  "/about/",
  "/accessibility/",
  "/changelog/",
  "/contact/",
  "/faq/",
  "/for-multi-clinic/",
  "/for-solo-clinics/",
  "/integrations/",
  "/pricing/",
  "/privacy/",
  "/status/",
  "/terms/",
  "/tools/",
  "/404/",
];

test.describe("secondary pages without scripts", () => {
  test.use({
    javaScriptEnabled: false,
    viewport: { width: 320, height: 846 },
  });

  for (const path of secondaryPaths) {
    test(`${path} keeps its main heading and fits at doubled text size`, async ({ page }) => {
      const response = await page.goto(path);
      expect(path === "/404/" ? [200, 404] : [200]).toContain(response?.status());
      await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toBeVisible();
      const widths = await page.evaluate(async () => {
        const root = document.documentElement;
        root.style.setProperty("--site-type-scale", "2");
        await document.fonts.ready;
        return { content: root.scrollWidth, viewport: root.clientWidth };
      });
      expect(widths.content).toBe(widths.viewport);
    });
  }

  test("the feature index uses native sections at 320px", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/tools/");
    const categories = page.getByRole("navigation", { name: "Feature categories" });
    const links = categories.getByRole("link");
    await expect(links).toHaveCount(8);
    for (let index = 0; index < 8; index++) {
      if (index > 0) await page.goto("/tools/");
      const link = links.nth(index);
      const fragment = await link.getAttribute("href");
      expect(fragment).toMatch(/^#[a-z-]+$/);
      await link.click({ timeout: 3000 });
      await expect(page).toHaveURL(new RegExp(`${fragment}$`));
      await expect(page.locator(String(fragment))).toBeVisible();
    }
  });
});
