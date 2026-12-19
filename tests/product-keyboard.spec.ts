import { expect, test } from "@playwright/test";

for (const width of [1024, 1152, 1440]) {
  test(`Product disclosure follows keyboard order and closes at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/workflows/");
    const nav = page.locator("body > header > section nav").first();
    const product = nav.getByRole("button", { name: "Product", exact: true });
    const panel = nav.getByRole("region", { name: "Product", exact: true });
    const customers = nav.getByRole("link", { name: "Customers", exact: true });
    const first = panel.getByRole("link", { name: /^Run the day/ });
    await product.focus();
    await page.keyboard.press("Enter");
    await expect(product).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Enter");
    await expect(panel).toHaveCount(0);
    await page.keyboard.press("Tab");
    await expect(customers).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(product).toBeFocused();
    await page.keyboard.press("Space");
    await page.keyboard.press("Tab");
    await expect(first).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(product).toBeFocused();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Escape");
    await expect(product).toBeFocused();
    await expect(panel).toHaveCount(0);
    await page.keyboard.press("Enter");
    await panel.getByRole("link").last().focus();
    await page.keyboard.press("Tab");
    await expect(customers).toBeFocused();
    await expect(panel).toHaveCount(0);
  });
}

test("Product hover and first click work together without chasing keyboard focus", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 850 });
  await page.goto("/workflows/", { waitUntil: "networkidle" });
  const header = page.locator("body > header");
  const product = header.getByRole("button", { name: "Product", exact: true });
  const panel = header.getByRole("region", { name: "Product", exact: true });
  const customers = header.getByRole("link", { name: "Customers", exact: true });
  await customers.focus();
  await product.hover();
  await expect(panel).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(customers).toBeFocused();
  await expect(panel).toHaveCount(0);

  await page.mouse.move(5, 400);
  await product.hover();
  await expect(panel).toBeVisible();
  await product.click();
  await expect(product).toHaveAttribute("aria-expanded", "true");
  const first = panel.getByRole("link", { name: /^Run the day/ });
  await page.keyboard.press("Tab");
  await expect(first).toBeFocused();
  await first.hover();
  await page.mouse.move(5, 815);
  // Allow the normal 120ms pointer-close grace period to finish before asserting.
  await page.waitForTimeout(180);
  await expect(first).toBeFocused();
  await expect(panel).toBeVisible();
  await panel.getByRole("link", { name: /^Checkout & money/ }).click();
  await expect(page).toHaveURL(/#checkout-money$/);
  await expect(panel).toHaveCount(0);
});
