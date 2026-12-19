import { expect, type Locator, test } from "@playwright/test";

test.use({ javaScriptEnabled: false });

async function expectReadableText(locator: Locator, minEm: number) {
  const fits = await locator.evaluate((element, minimum) => {
    const bounds = element.getBoundingClientRect();
    if (bounds.width < Number.parseFloat(getComputedStyle(element).fontSize) * minimum)
      return false;
    const text = document.createRange();
    text.selectNodeContents(element);
    return [...text.getClientRects()].every(
      (rect) => rect.left >= bounds.left - 1 && rect.right <= bounds.right + 1,
    );
  }, minEm);
  expect(fits).toBe(true);
}

for (const [width, tracks] of [
  [820, 1],
  [1359, 1],
  [1360, 3],
]) {
  test(`status evidence stays readable with ${tracks} columns at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("/status/");
    await page.locator("html").evaluate(async (root) => {
      root.style.setProperty("--site-type-scale", "2");
      await document.fonts.ready;
    });
    const card = page.getByTestId("status-trust-actions");
    expect(
      await card.evaluate((e) => getComputedStyle(e).gridTemplateColumns.split(" ").length),
    ).toBe(tracks);
    await expectReadableText(
      card.getByText("Evidence reviewed, not live-monitored", { exact: true }),
      5.5,
    );
    await expectReadableText(card.getByText(/Source reviewed through 6 August 2026/), 12);
    const link = card.getByRole("link", { name: /Request current confirmation/ });
    await expect(link).toHaveAttribute(
      "href",
      "/contact/?intent=security&source=status&request=deployment-status#request",
    );
    await link.focus();
    await expect(link).toBeFocused();
    if (width === 820) {
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(
        /\?intent=security&source=status&request=deployment-status#request$/,
      );
      await expect(
        page.locator("#request").getByRole("link", { name: "email us about your request" }),
      ).toBeVisible();
    }
  });
}

for (const [width, tracks] of [
  [820, 1],
  [1199, 1],
  [1200, 2],
]) {
  test(`connector evidence stays readable with ${tracks} columns at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("/integrations/");
    await page.locator("html").evaluate(async (root) => {
      root.style.setProperty("--site-type-scale", "2");
      await document.fonts.ready;
    });
    const row = page
      .locator("main details li")
      .filter({ hasText: "Meta WhatsApp Business Cloud API" });
    const disclosure = row.locator("xpath=ancestor::details[1]");
    const summary = disclosure.locator("summary");
    await summary.focus();
    await page.keyboard.press("Enter");
    await expect(disclosure).toHaveAttribute("open", "");
    await expect(summary).toBeFocused();
    expect(
      await row.evaluate((e) => getComputedStyle(e).gridTemplateColumns.split(" ").length),
    ).toBe(tracks);
    await expectReadableText(row.getByText("Meta WhatsApp Business Cloud API", { exact: true }), 6);
    await expectReadableText(row.getByText(/Clinic-owned Meta credentials/), 7);
    await expect(row.getByText("Configured pilot", { exact: true })).toBeVisible();
  });
}
