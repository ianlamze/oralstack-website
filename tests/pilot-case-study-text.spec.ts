import { expect, test } from "@playwright/test";

for (const width of [320, 390, 820, 1440]) {
  test(`Pilot evidence and actions fit at double text size and ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/customers/dfi-synergy/");
    const root = page.locator("html");
    await root.evaluate(async (html) => {
      html.style.setProperty("--site-type-scale", "2");
      await document.fonts.ready;
    });
    expect(await root.evaluate((html) => html.scrollWidth)).toBe(width);

    const early = page.getByTestId("case-study-early-actions");
    for (const action of await early.getByRole("link").all()) {
      const bounds = await action.boundingBox();
      expect(bounds).not.toBeNull();
      expect(bounds?.x).toBeGreaterThanOrEqual(0);
      expect((bounds?.x ?? 0) + (bounds?.width ?? 0)).toBeLessThanOrEqual(width);
    }

    const jump = page.getByRole("link", { name: "How we measured", exact: true });
    await jump.focus();
    await jump.press("Enter");
    const heading = page.getByRole("heading", { name: "How the numbers were measured" });
    await expect(heading).toBeFocused();
    await expect(heading).toBeInViewport({ ratio: 1 });
    const card = heading.locator("..");
    expect(await card.evaluate((node) => node.scrollWidth)).toBe(
      await card.evaluate((node) => node.clientWidth),
    );
    await expect(card.getByRole("link", { name: "ask about the methodology" })).toHaveAttribute(
      "href",
      "/contact/?intent=question&source=dfi-synergy#request",
    );
  });
}
