import { expect, test } from "@playwright/test";

for (const width of [320, 390, 820, 1440]) {
  test(`Security evidence and reporting fit at double text size and ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/security/");
    const root = page.locator("html");
    await root.evaluate(async (html) => {
      html.style.setProperty("--site-type-scale", "2");
      await document.fonts.ready;
    });
    expect(await root.evaluate((html) => html.scrollWidth)).toBe(width);

    if (width < 768) {
      const summaries = page.locator("main details > summary");
      for (const summary of await summaries.all()) {
        if ((await summary.locator("..").getAttribute("open")) !== null) continue;
        await summary.focus();
        await expect(summary).toBeFocused();
        await summary.press("Enter");
        await expect(summary.locator("..")).toHaveAttribute("open", "");
      }
    }
    expect(await root.evaluate((html) => html.scrollWidth)).toBe(width);
    const address = page.getByRole("link", { name: "security@oralstack.com", exact: true });
    await expect(address).toHaveAttribute("href", "mailto:security@oralstack.com");
    await address.focus();
    await expect(address).toBeFocused();
    const actions = page.getByRole("link", { name: "Request security review", exact: true });
    await expect(actions).toHaveCount(2);
    for (const action of await actions.all()) {
      await expect(action).toHaveAttribute(
        "href",
        "/contact/?intent=security&source=security&request=security-questionnaire#request",
      );
    }
  });
}
