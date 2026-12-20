import { expect, test } from "@playwright/test";

for (const [width, scale] of [
  [390, 1],
  [820, 1],
  [1440, 1],
  [820, 2],
  [1440, 2],
]) {
  test(`status definitions and closing action stay grouped at ${width}px and ${scale}x`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 940 });
    await page.route("**/api/contact", (route) => route.abort());
    await page.goto("/status/");
    await page.evaluate(async (factor) => {
      document.documentElement.style.setProperty("--site-type-scale", String(factor));
      await document.fonts.ready;
    }, scale);
    const main = page.getByRole("main");
    const legend = main.getByRole("heading", { name: "Available", exact: true }).locator("../..");
    expect(await legend.evaluate((element) => getComputedStyle(element).alignItems)).toMatch(
      /^(?:flex-)?start$/,
    );
    const gaps = await legend.locator("h2").evaluateAll((headings) =>
      headings.map((heading) => {
        const body = heading.nextElementSibling;
        return body
          ? body.getBoundingClientRect().top - heading.getBoundingClientRect().bottom
          : -1;
      }),
    );
    expect(gaps).toHaveLength(5);
    expect(gaps.every((gap) => Math.abs(gap - 8) < 1)).toBe(true);

    const incident = main
      .getByText("No live incident history is asserted from this page.", { exact: true })
      .locator("..");
    const title = main.getByRole("heading", { name: "Need a current deployment check?" });
    const card = title.locator("../../..");
    const link = card.getByRole("link", { name: "Request confirmation →" });
    const [notice, box, heading, copy, button, footer] = await Promise.all([
      incident.boundingBox(),
      card.boundingBox(),
      title.boundingBox(),
      title.locator("+ p").boundingBox(),
      link.boundingBox(),
      page.getByRole("contentinfo").boundingBox(),
    ]);
    if (!notice || !box || !heading || !copy || !button || !footer)
      throw new Error("Missing layout bounds");
    expect(box.y - (notice.y + notice.height)).toBeCloseTo(32, 0);
    expect(footer.y - (box.y + box.height)).toBeCloseTo(width >= 768 ? 64 : 48, 0);
    if (button.y >= copy.y + copy.height) expect(button.x).toBeCloseTo(heading.x, 0);
    await expect(link).toHaveAttribute(
      "href",
      "/contact/?intent=security&source=status&request=deployment-status#request",
    );
    await link.focus();
    await expect(link).toBeFocused();
  });
}
