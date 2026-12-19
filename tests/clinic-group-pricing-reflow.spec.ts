import { expect, test } from "@playwright/test";

test.use({ javaScriptEnabled: false });

for (const { width, scale, stacked } of [
  { width: 320, scale: 2, stacked: true },
  { width: 390, scale: 1, stacked: true },
  { width: 768, scale: 2, stacked: true },
  { width: 820, scale: 1, stacked: false },
  { width: 820, scale: 1.58, stacked: false },
  { width: 820, scale: 1.59, stacked: true },
  { width: 820, scale: 2, stacked: true },
  { width: 1440, scale: 1, stacked: false },
  { width: 1440, scale: 2, stacked: true },
]) {
  test(`group pricing keeps its qualification readable at ${width}px and ${scale}x`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("/for-multi-clinic/");
    await page.locator("html").evaluate(async (root, scale) => {
      root.style.setProperty("--site-type-scale", String(scale));
      await document.fonts.ready;
    }, scale);
    const amount = page.getByText(/^\$200\s*× clinics$/);
    const row = amount.locator("..");
    const scope = row.getByText(/^Pilot pricing applies per clinic\./);
    await expect(scope).toContainText("proposal and MSA");
    const layout = await scope.evaluate((copy) => {
      const amount = copy.previousElementSibling;
      const card = copy.parentElement?.parentElement;
      if (!amount || !card) throw new Error("Expected the amount and its pricing card");
      const a = amount.getBoundingClientRect();
      const c = copy.getBoundingClientRect();
      const cardBox = card.getBoundingClientRect();
      const text = document.createRange();
      text.selectNodeContents(copy);
      return {
        stacked: c.top >= a.bottom,
        readingWidth: c.width / Number.parseFloat(getComputedStyle(copy).fontSize),
        fitsCard: [...text.getClientRects()].every(
          (r) => r.left >= cardBox.left && r.right <= cardBox.right,
        ),
        continuationGap: c.top - a.bottom,
      };
    });
    expect(layout.stacked).toBe(stacked);
    expect(layout.readingWidth).toBeGreaterThanOrEqual(width === 320 ? 8 : 11.9);
    expect(layout.fitsCard).toBe(true);
    if (stacked) expect(layout.continuationGap).toBeLessThan(12);
    const link = row.locator("..").getByRole("link", { name: /Full pricing/ });
    await expect(link).toHaveAttribute("href", "/pricing");
    if (width === 820 && scale === 2) {
      await link.focus();
      await expect(link).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(/\/pricing\/?$/);
      await expect(page.locator("main h1")).toBeVisible();
    }
  });
}
