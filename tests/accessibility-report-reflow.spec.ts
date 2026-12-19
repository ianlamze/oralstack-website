import { expect, test } from "@playwright/test";

for (const width of [320, 390, 820, 1440]) {
  test(`Accessibility report fits at double site text size and ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/accessibility/");
    const root = page.locator("html");
    const address = "accessibility@oralstack.com";
    const links = page.getByRole("link", { name: address, exact: true });
    await expect(links).toHaveCount(2);
    const sizes = await root.evaluate(async (html) => {
      await document.fonts.ready;
      const h1 = document.querySelector("main h1");
      if (!h1) throw new Error("Missing page title");
      const before = parseFloat(getComputedStyle(h1).fontSize);
      html.style.setProperty("--site-type-scale", "2");
      return { before, after: parseFloat(getComputedStyle(h1).fontSize) };
    });
    expect(sizes.after / sizes.before).toBeCloseTo(2);
    expect(await root.evaluate((html) => html.scrollWidth)).toBe(width);

    const card = page
      .getByRole("heading", { name: "Report an accessibility issue" })
      .locator("../..");
    const textFits = await card.evaluate((element) => {
      const bounds = element.getBoundingClientRect();
      return [...element.querySelectorAll("h2, p, a")]
        .filter((child) => child.getClientRects().length > 0)
        .every((child) => {
          const range = document.createRange();
          range.selectNodeContents(child);
          return [...range.getClientRects()].every(
            (rect) => rect.left >= bounds.left - 1 && rect.right <= bounds.right + 1,
          );
        });
    });
    expect(textFits).toBe(true);
    for (const link of await links.all()) {
      await expect(link).toHaveAttribute("href", `mailto:${address}`);
      await link.focus();
      await expect(link).toBeFocused();
    }
  });
}
