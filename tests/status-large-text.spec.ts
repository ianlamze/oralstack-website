import { expect, test } from "@playwright/test";

for (const width of [320, 390, 820, 1440]) {
  test(`Status labels and confirmation links fit at double text size and ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/status/");
    const root = page.locator("html");
    await root.evaluate(async (html) => {
      await document.fonts.ready;
      html.style.setProperty("--site-type-scale", "2");
    });
    expect(await root.evaluate((html) => html.scrollWidth)).toBe(width);

    const setupLabel = page
      .getByRole("listitem")
      .filter({ hasText: "Optional Plato connection" })
      .getByText("Available with clinic setup", { exact: true });
    const checkCard = page
      .getByRole("heading", { name: "Need a current deployment check?" })
      .locator("xpath=ancestor::section[1]/div[1]/div[1]");
    await expect(setupLabel).toBeVisible();
    for (const box of [setupLabel, checkCard]) {
      expect(
        await box.evaluate((element) => {
          const bounds = element.getBoundingClientRect();
          const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
          for (let node = walker.nextNode(); node; node = walker.nextNode()) {
            if (!node.textContent?.trim()) continue;
            const range = document.createRange();
            range.selectNodeContents(node);
            if (
              [...range.getClientRects()].some(
                (rect) => rect.left < bounds.left - 1 || rect.right > bounds.right + 1,
              )
            )
              return false;
          }
          return true;
        }),
      ).toBe(true);
    }
    for (const name of ["Request current confirmation →", "Request confirmation →"]) {
      const link = page.getByRole("link", { name, exact: true });
      await expect(link).toHaveAttribute(
        "href",
        "/contact/?intent=security&source=status&request=deployment-status#request",
      );
      await link.focus();
      await expect(link).toBeFocused();
    }
  });
}
