import { expect, test } from "@playwright/test";

const cases = [
  { path: "/workflows/", width: 320, scale: 1, scripts: false },
  { path: "/book-a-demo/", width: 320, scale: 2, scripts: true },
  { path: "/workflows/", width: 390, scale: 1, scripts: true },
  { path: "/book-a-demo/", width: 820, scale: 1, scripts: false },
  { path: "/workflows/", width: 1152, scale: 2, scripts: true },
  { path: "/security/", width: 1440, scale: 2, scripts: true },
] as const;

for (const { path, width, scale, scripts } of cases) {
  test(`The skip link keeps the ${path} introduction visible at ${width}px, scale ${scale}, scripts ${scripts ? "on" : "off"}`, async ({
    browser,
    baseURL,
  }) => {
    const context = await browser.newContext({
      baseURL,
      viewport: { width, height: width === 1152 ? 420 : 900 },
      reducedMotion: "reduce",
      javaScriptEnabled: scripts,
    });
    try {
      const page = await context.newPage();
      await page.goto(path);
      await page.locator("html").evaluate(async (html, factor) => {
        html.style.setProperty("--site-type-scale", String(factor));
        await document.fonts.ready;
      }, scale);

      await page.keyboard.press("Tab");
      await expect(page.getByRole("link", { name: "Skip to main content" })).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(/#main-content$/);
      await expect(page.locator("#main-content")).toBeFocused();
      const header = page.locator("body > header");
      const main = page.getByRole("main");
      for (const intro of [
        main.locator("p:visible").first(),
        main.getByRole("heading", { level: 1 }),
      ]) {
        await expect
          .poll(async () => {
            const [mast, bounds] = await Promise.all([header.boundingBox(), intro.boundingBox()]);
            return mast && bounds ? bounds.y - mast.y - mast.height : -1;
          })
          .toBeGreaterThanOrEqual(0);
      }
      await page.keyboard.press("Tab");
      await expect(main.locator(":focus")).toHaveCount(1);
    } finally {
      await context.close();
    }
  });
}
