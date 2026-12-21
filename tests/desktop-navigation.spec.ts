import { expect, test } from "@playwright/test";

for (const mode of ["disabled", "blocked"] as const) {
  test(`desktop Product opens Workflows with client scripts ${mode}`, async ({
    browser,
    baseURL,
  }) => {
    const context = await browser.newContext({
      baseURL,
      javaScriptEnabled: mode !== "disabled",
      viewport: { width: mode === "disabled" ? 1440 : 1024, height: 900 },
    });
    try {
      if (mode === "blocked") await context.route("**/_next/**/*.js", (route) => route.abort());
      const page = await context.newPage();
      await page.goto("/");
      const product = page.getByRole("link", { name: "Product", exact: true });
      await expect(product).toBeVisible();
      await product.focus();
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(/\/workflows\/?$/);
      await expect(page.locator("#patient-care")).toBeVisible();
    } finally {
      await context.close();
    }
  });
}

test("desktop fallback keeps keyboard focus when scripts arrive", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  let release = () => {};
  const scripts = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/_next/**/*.js", async (route) => {
    await scripts;
    await route.continue();
  });
  try {
    await page.goto("/", { waitUntil: "commit" });
    const product = page.getByRole("link", { name: "Product", exact: true });
    await product.focus();
    release();
    await page.waitForLoadState("networkidle");
    await expect(product).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/workflows\/?$/);
  } finally {
    release();
  }
});

test("desktop Product menu still opens and returns focus with Escape", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const product = page.getByRole("button", { name: "Product", exact: true });
  await expect(product).toBeVisible();
  await product.focus();
  await page.keyboard.press("Enter");
  const menu = page.getByRole("region", { name: "Product", exact: true });
  await expect(menu.getByRole("link", { name: /Checkout & money/ })).toHaveAttribute(
    "href",
    "/workflows#checkout-money",
  );
  await page.keyboard.press("Escape");
  await expect(product).toBeFocused();
  await expect(menu).toHaveCount(0);
});
