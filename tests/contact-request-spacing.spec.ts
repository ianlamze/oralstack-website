import { expect, test } from "@playwright/test";

for (const [width, scale] of [
  [390, 1],
  [820, 1],
  [1440, 1],
  [820, 2],
]) {
  test(`contact request introduction stays with the form at ${width}px and ${scale}x`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.route("**/api/contact", (route) => route.abort());
    await page.goto("/contact/?intent=pilot#request");
    const request = page.locator("#request");
    const intro = request.getByText("Or send us a structured request", { exact: true });
    const email = request.getByRole("link", { name: "email us about your request" });
    const privacy = page.getByTestId("contact-channel-privacy");
    await expect(intro).toBeVisible();
    await expect(email).toHaveAttribute("href", /^mailto:/);
    await expect(request.getByRole("tab", { name: "Pilot proposal" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(privacy.getByRole("link")).toHaveAttribute("href", "/privacy#contact-requests");
    await page.evaluate(async (factor) => {
      document.documentElement.style.setProperty("--site-type-scale", String(factor));
      await document.fonts.ready;
    }, scale);
    const [introBox, leadBox, noticeBox] = await Promise.all([
      intro.boundingBox(),
      email.locator("..").boundingBox(),
      privacy.boundingBox(),
    ]);
    if (!introBox || !leadBox || !noticeBox) throw new Error("Missing request layout bounds");
    const leadingGap = leadBox.y - (introBox.y + introBox.height);
    const groupGap = introBox.y - (noticeBox.y + noticeBox.height);
    expect(leadingGap).toBeGreaterThan(0);
    expect(leadingGap).toBeLessThanOrEqual(20);
    expect(groupGap).toBeGreaterThanOrEqual(32);
    expect(groupGap).toBeLessThanOrEqual(52);
    expect(groupGap).toBeGreaterThan(leadingGap);
  });
}
