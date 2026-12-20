import { expect, test } from "@playwright/test";

for (const width of [1280, 1440]) {
  test(`Desktop workflow index wraps and leaves link destinations visible at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/workflows/");
    await page.locator("html").evaluate(async (html) => {
      html.style.setProperty("--site-type-scale", "2");
      await document.fonts.ready;
    });

    const index = page.getByRole("navigation", { name: "Workflow sections" });
    const links = index.getByRole("link");
    await expect(links).toHaveCount(7);
    expect(await page.locator("html").evaluate((html) => html.scrollWidth)).toBe(width);
    for (const link of await links.all()) {
      const href = await link.getAttribute("href");
      expect(href).toMatch(/^#[a-z-]+$/);
      const linkBox = await link.boundingBox();
      const indexBox = await index.boundingBox();
      if (!linkBox || !indexBox) throw new Error("Workflow index link is missing");
      expect(linkBox.x).toBeGreaterThanOrEqual(indexBox.x);
      expect(linkBox.x + linkBox.width).toBeLessThanOrEqual(indexBox.x + indexBox.width + 1);
      await link.focus();
      await expect(link).toBeFocused();
    }

    const last = links.last();
    await last.press("Enter");
    await expect(page).toHaveURL(/#organization-security$/);
    const section = page.locator("#desktop-organization-security");
    await expect
      .poll(async () => {
        const box = await section.boundingBox();
        const nav = await index.boundingBox();
        return box && nav ? box.y - nav.y - nav.height : -1;
      })
      .toBeGreaterThanOrEqual(4);
    await expect(section.getByRole("heading", { level: 2 })).toBeInViewport();
    const header = page.locator("body > header");
    const headerBox = await header.boundingBox();
    const navBox = await index.boundingBox();
    if (!headerBox || !navBox) throw new Error("Sticky navigation or site header is missing");
    expect(navBox.y).toBeGreaterThanOrEqual(headerBox.y + headerBox.height - 1);
    const first = links.first();
    await first.focus();
    await expect(first).toBeFocused();
    const firstBox = await first.boundingBox();
    expect(firstBox?.y).toBeGreaterThanOrEqual(headerBox.y + headerBox.height);
  });
}

for (const width of [390, 820, 1440]) {
  test(`Workflow demo action stays near its explanation at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 820 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/workflows/");
    await page.evaluate(() => document.fonts.ready);
    const main = page.getByRole("main");
    const action = main.getByRole("link", { name: "Request a demo" });
    const closing = main.locator(":scope > section").last();
    const body = closing.locator("p");
    const footer = page.getByRole("contentinfo");
    await expect(action).toHaveAttribute("href", /^\/book-a-demo\/?$/);
    const boxes = await Promise.all([
      action.boundingBox(),
      body.boundingBox(),
      footer.boundingBox(),
    ]);
    const [button, copy, bottom] = boxes;
    if (!button || !copy || !bottom) throw new Error("Missing workflow page layout");
    const footerGap = bottom.y - Math.max(button.y + button.height, copy.y + copy.height);
    expect(footerGap).toBeGreaterThanOrEqual(38);
    expect(footerGap).toBeLessThanOrEqual(66);
    if (width < 768) {
      expect(button.y - copy.y - copy.height).toBeCloseTo(24, 0);
    } else {
      expect(button.x - copy.x - copy.width).toBeLessThanOrEqual(40);
      expect(button.x).toBeGreaterThan(copy.x + copy.width);
    }
    await action.focus();
    await expect(action).toBeFocused();
  });
}
