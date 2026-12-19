import { expect, test } from "@playwright/test";

const bundles = /\/_next\/static\/.*\.js(?:\?|$)/;

for (const width of [390, 820, 1440]) {
  test(`Workflow links and summaries work with stalled scripts at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.route(bundles, (route) => route.abort());
    await page.goto("/workflows/#billing");

    const index = page.getByRole("navigation", { name: "Workflow shortcuts" });
    await expect(index.getByRole("link")).toHaveCount(7);
    if (width === 390) {
      const last = index.getByRole("link", { name: "Organization and security" });
      await last.focus();
      await expect(last).toBeInViewport();
      expect(await index.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
    }
    const checkout = page.locator("#checkout-money");
    await expect(checkout.getByRole("heading", { name: "Checkout and money" })).toBeInViewport();
    await expect(checkout.getByRole("link")).toHaveAttribute(
      "href",
      "/book-a-demo?focus=checkout-money",
    );
    await expect(page.getByRole("navigation", { name: "Workflow sections" })).toHaveCount(0);

    await index.getByRole("link", { name: "Patient care" }).press("Enter");
    await expect(page).toHaveURL(/#patient-care$/);
    await expect(
      page.locator("#patient-care").getByRole("heading", { name: "Patient care" }),
    ).toBeInViewport();
    await page.goBack();
    await expect(page).toHaveURL(/#billing$/);
    await checkout.getByRole("link").click();
    await expect(page).toHaveURL(/\/book-a-demo\/?\?focus=checkout-money$/);
  });
}

for (const width of [390, 1440]) {
  test(`Late scripts leave a focused workflow shortcut in place at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    let release = () => {};
    const delay = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route(bundles, async (route) => {
      await delay;
      await route.continue();
    });
    try {
      await page.goto("/workflows/", { waitUntil: "commit" });
      const shortcut = page
        .getByRole("navigation", { name: "Workflow shortcuts" })
        .getByRole("link", { name: "Checkout and money" });
      await shortcut.focus();
      release();
      await page.waitForLoadState("load");
      await expect(shortcut).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(/#checkout-money$/);
      const enhanced = page.getByRole("navigation", { name: "Workflow sections" });
      await expect(enhanced).toBeVisible();
      const section =
        width < 1280
          ? page.locator("#checkout-money h4")
          : page.locator("#desktop-checkout-money h2");
      await expect(section).toBeInViewport();
      await expect(
        width < 1280 ? page.locator("#checkout-money") : page.locator("#desktop-checkout-money"),
      ).toBeFocused();
    } finally {
      release();
    }
  });
}

for (const [width, fragment] of [
  [390, "#checkout-money"],
  [1440, "#checkout-money"],
  [390, ""],
  [1440, ""],
] as const) {
  test(`Late scripts preserve an in-progress workflow read at ${width}px from ${fragment || "the page top"}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    let release = () => {};
    const delay = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route(bundles, async (route) => {
      await delay;
      await route.continue();
    });
    try {
      await page.goto(`/workflows/${fragment}`, { waitUntil: "commit" });
      const summary = page
        .locator("#checkout-money .workflow-static-only")
        .getByText(/Staff review billable lines/);
      await expect(summary).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      await page
        .locator("#checkout-money")
        .evaluate((target) => target.scrollIntoView({ block: "start" }));
      await page.mouse.move(width / 2, 440);
      await page.mouse.wheel(0, 135);
      await expect
        .poll(async () => (await page.locator("#checkout-money").boundingBox())?.y)
        .toBeLessThan(45);
      const before = await summary.boundingBox();
      release();
      await page.waitForLoadState("networkidle");
      await expect(summary).toBeVisible();
      expect((await summary.boundingBox())?.y).toBe(before?.y);
      await expect(page.getByRole("navigation", { name: "Workflow sections" })).toHaveCount(0);
    } finally {
      release();
    }
  });
}
