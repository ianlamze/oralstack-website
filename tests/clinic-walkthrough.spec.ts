import { expect, test } from "@playwright/test";

for (const width of [320, 390, 820, 1440]) {
  test(`walkthrough request at ${width}px keeps setup, focus, contact and proof distinct`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/book-a-demo/?source=pricing&start=new-clinic&focus=checkout-money");
    const main = page.getByRole("main");
    const openFirstParty = main.getByRole("button", { name: "Use Oralstack request form" });
    const details = main.getByRole("region", { name: "Your clinic and walkthrough" });
    await expect(openFirstParty.or(details)).toBeVisible();
    if (await openFirstParty.isVisible()) await openFirstParty.click();
    await expect(details.getByLabel("How would you like to start?")).toHaveValue("new-clinic");
    await expect(details.getByLabel("Start the walkthrough with")).toHaveValue("checkout-money");
    await expect(details.locator("[required]")).toHaveCount(5);
    const expectations = main.getByRole("complementary", { name: "What to expect" });
    await expect(expectations.getByRole("link", { name: /Security/ })).toHaveAttribute(
      "href",
      "/security",
    );
    await expect(expectations.getByText(/\$200\/clinic\/month, no per-seat charges/)).toBeVisible();
    await expect(
      expectations.getByRole("link", { name: /case study and methodology/ }),
    ).toHaveAttribute("href", "/customers/dfi-synergy/");
    await expect(details.getByTestId("request-privacy-notice")).toContainText(
      "Clinic details only.",
    );
    if (width === 320) {
      const root = page.locator("html");
      await root.evaluate((element) => element.style.setProperty("--site-type-scale", "2"));
      const overflow = await root.evaluate((element) => element.scrollWidth - element.clientWidth);
      expect(overflow).toBe(0);
    }
  });
}
