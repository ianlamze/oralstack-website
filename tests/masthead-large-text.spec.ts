import { expect, test } from "@playwright/test";

for (const [width, height] of [
  [1024, 800],
  [1152, 420],
  [1440, 800],
]) {
  test(`Desktop masthead and Product links are reachable when text is doubled at ${width}×${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/integrations/");
    const root = page.locator("html");
    await root.evaluate(async (html) => {
      html.style.setProperty("--site-type-scale", "2");
      await document.fonts.ready;
    });
    expect(await root.evaluate((html) => html.scrollWidth)).toBe(width);
    const header = page.locator("header").first();
    const appointment = header.getByRole("link", { name: "Request a walkthrough", exact: true });
    await expect(appointment).toHaveAttribute("href", "/book-a-demo");
    await expect(appointment).toBeInViewport({ ratio: 1 });

    const product = header.getByRole("button", { name: "Product", exact: true });
    await product.focus();
    await product.press("Enter");
    const dropdown = page.getByRole("region", { name: "Product", exact: true });
    await expect(dropdown).toBeVisible();
    await expect(dropdown).toBeInViewport({ ratio: 1 });
    expect(await root.evaluate((html) => html.scrollWidth)).toBe(width);

    const finalLink = dropdown.getByRole("link", { name: /See guided setup/ });
    for (let count = 0; count < 25; count++) {
      if (await finalLink.evaluate((el) => document.activeElement === el)) break;
      await page.keyboard.press("Tab");
    }
    await expect(finalLink).toBeFocused();
    const action = finalLink.getByText("See guided setup", { exact: true });
    await expect(action).toBeInViewport({ ratio: 1 });
    await page.keyboard.press("Escape");
    await expect(dropdown).toHaveCount(0);
    await expect(product).toBeFocused();

    const platoLink = page.getByRole("link", { name: "Review the optional Plato connection" });
    await platoLink.focus();
    await platoLink.press("Enter");
    await expect(page).toHaveURL(/#plato$/);
    await expect
      .poll(async () => {
        const section = await page.locator("#plato").boundingBox();
        const box = await header.boundingBox();
        return !!section && !!box && section.y >= box.y + box.height;
      })
      .toBe(true);
  });
}
