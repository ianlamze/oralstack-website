import { expect, test } from "@playwright/test";

for (const width of [768, 820]) {
  test(`Pricing amount and inclusions stack at ${width}px with doubled site text`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("/pricing/");
    await page.locator("html").evaluate(async (html) => {
      html.style.setProperty("--site-type-scale", "2");
      await document.fonts.ready;
    });
    const amount = page.getByText("$200", { exact: true });
    const includes = page.getByText("Includes", { exact: true });
    const quote = amount.locator("xpath=../../..");
    const action = quote.getByRole("link", { name: "Request a pilot proposal" });
    await expect(action).toHaveAttribute("href", "/contact/?intent=pilot&source=pricing#request");
    const costBox = await amount.boundingBox();
    const scopeBox = await includes.boundingBox();
    expect(costBox && scopeBox && scopeBox.y > costBox.y + costBox.height).toBe(true);
    expect(await page.locator("html").evaluate((html) => html.scrollWidth)).toBe(width);
  });
}

test.describe("Native FAQ without scripts", () => {
  test.use({ javaScriptEnabled: false });

  test("FAQ disclosures remain inside 320px at doubled site text", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 850 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/faq/#faq-exit");
    await page.locator("html").evaluate(async (html) => {
      html.style.setProperty("--site-type-scale", "2");
      await document.fonts.ready;
    });
    const question = page.getByText("What if Oralstack goes out of business?", { exact: true });
    const summary = question.locator("..");
    const group = page.locator("#faq-exit");
    await summary.focus();
    await page.keyboard.press("Enter");
    await expect(group).toHaveAttribute("open", "");
    await expect(
      group.getByText(/Each pilot agreement defines a data-handover plan/),
    ).toBeVisible();
    await expect(summary).toBeFocused();
    expect(await page.locator("html").evaluate((html) => html.scrollWidth)).toBe(320);
    const width = await group.evaluate((el) => el.getBoundingClientRect().right);
    expect(width).toBeLessThanOrEqual(320);
    await page.keyboard.press("Space");
    await expect(group).not.toHaveAttribute("open", "");
  });
});
