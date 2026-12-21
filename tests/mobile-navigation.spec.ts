import { expect, test } from "@playwright/test";

for (const mode of ["disabled", "blocked"] as const) {
  test(`mobile links work with client scripts ${mode}`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({
      baseURL,
      javaScriptEnabled: mode !== "disabled",
      viewport: { width: mode === "disabled" ? 390 : 820, height: 900 },
    });
    try {
      if (mode === "blocked") await context.route("**/_next/**/*.js", (route) => route.abort());
      const page = await context.newPage();
      await page.goto("/");
      const menu = page.getByLabel("Browse site");
      const nav = page.getByRole("navigation", { name: "Site navigation" });
      await expect(menu).toBeVisible();
      await expect(nav).toHaveCount(0);
      await menu.focus();
      await page.keyboard.press("Enter");
      await expect(nav).toBeVisible();
      await page.keyboard.press("Tab");
      await expect(nav.getByRole("link", { name: "For one clinic" })).toBeFocused();
      await expect(nav.getByRole("link", { name: "Request a walkthrough" })).toHaveAttribute(
        "href",
        "/book-a-demo",
      );
      await nav.getByRole("link", { name: "Workflows" }).click();
      await expect(page).toHaveURL(/\/workflows\/?$/);
      await expect(page.locator("#patient-care")).toBeVisible();
    } finally {
      await context.close();
    }
  });
}

test("opening the fallback before hydration keeps that navigation open", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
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
    await page.getByLabel("Browse site").click();
    const nav = page.getByRole("navigation", { name: "Site navigation" });
    await expect(nav).toBeVisible();
    release();
    await page.waitForLoadState("networkidle");
    await expect(nav).toBeVisible();
    await nav.getByRole("link", { name: "Customers" }).click();
    await expect(page).toHaveURL(/\/customers\/?$/);
  } finally {
    release();
  }
});
