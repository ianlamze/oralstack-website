import { expect, test } from "@playwright/test";

for (const width of [390, 820, 1440]) {
  test(`Visit trail gets to the checkout workflow and clinic setup at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/workflows/");
    await page
      .getByRole("navigation", { name: "Follow a visit" })
      .getByRole("link", { name: /Hand off to checkout/ })
      .click();
    await expect(page).toHaveURL(/#checkout-money$/);
    const destination =
      width >= 1280
        ? page.locator("#desktop-checkout-money h2")
        : page.locator("#checkout-money h4");
    await expect(destination).toBeVisible();
    const setup = page.getByRole("link", { name: "See the clinic setup paths" });
    await expect(setup).toHaveAttribute("href", "/switching/");
    await setup.click();
    await expect(
      page.getByRole("heading", { name: "Choose how your clinic starts." }),
    ).toBeVisible();
    const startingPaths = page.getByRole("navigation", { name: "Choose a starting path" });
    await expect(startingPaths.getByRole("link")).toHaveCount(4);
    await startingPaths.getByRole("link", { name: "Move from paper" }).click();
    await expect(page).toHaveURL(/#move-records$/);
    await expect(page.locator("#move-records").getByRole("link")).toHaveAttribute(
      "href",
      "/contact/?intent=migration&source=switching&start=paper-spreadsheets#request",
    );
  });
}
