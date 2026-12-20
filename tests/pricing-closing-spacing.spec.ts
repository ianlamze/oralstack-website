import { expect, test } from "@playwright/test";

for (const [width, scale] of [
  [390, 1],
  [820, 1],
  [1440, 1],
  [320, 2],
  [820, 2],
  [1024, 2],
]) {
  test(`Pricing closing card reflows at ${width}px and ${scale}x`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/pricing/");
    await page.locator("html").evaluate(async (html, factor) => {
      html.style.setProperty("--site-type-scale", String(factor));
      await document.fonts.ready;
    }, scale);
    const heading = page.getByRole("heading", { name: "Request a scoped pilot proposal." });
    const card = heading.locator("../..");
    const procurement = card.getByRole("link", { name: "security & compliance hub" });
    const proposal = card.getByRole("link", { name: "Request a pilot proposal", exact: true });
    await expect(procurement).toHaveAttribute("href", "/security");
    await expect(proposal).toHaveAttribute("href", "/contact/?intent=pilot&source=pricing#request");
    await procurement.focus();
    await page.keyboard.press("Tab");
    await expect(proposal).toBeFocused();
    const box = await card.evaluate((el) => {
      const read = (target: Element | null) => {
        if (!target) throw new Error("Missing layout element");
        return target.getBoundingClientRect().toJSON();
      };
      return {
        card: read(el),
        copy: read(el.querySelector("p")),
        button: read(el.querySelector("a:last-child:has(svg)")),
        arrow: read(el.querySelector("a svg")),
        footer: read(document.querySelector("footer")),
      };
    });
    expect(box.button.height).toBeGreaterThanOrEqual(44);
    expect(box.arrow.width).toBeGreaterThanOrEqual(16);
    expect(box.arrow.right).toBeLessThan(box.button.right);
    expect(box.button.right).toBeLessThan(box.card.right);
    expect(box.footer.top - box.card.bottom).toBe(width >= 768 ? 64 : 48);
    if (scale === 2 || width < 500) {
      expect(box.button.top).toBeGreaterThanOrEqual(box.copy.bottom + 20);
    } else {
      expect(box.button.left - box.copy.right).toBeGreaterThanOrEqual(24);
      expect(box.button.left - box.copy.right).toBeLessThan(100);
    }
    expect(await page.locator("html").evaluate((html) => html.scrollWidth)).toBe(width);
  });
}
