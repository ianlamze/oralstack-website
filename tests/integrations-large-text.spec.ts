import { expect, test } from "@playwright/test";

for (const width of [320, 390, 768, 820, 1440]) {
  test(`Connector disclosures and labels fit at double text size and ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/integrations/");
    const root = page.locator("html");
    await root.evaluate(async (html) => {
      html.style.setProperty("--site-type-scale", "2");
      await document.fonts.ready;
    });
    expect(await root.evaluate((html) => html.scrollWidth)).toBe(width);

    const summaries = page.locator("main details > summary");
    for (const summary of await summaries.all()) {
      await summary.focus();
      await expect(summary).toBeFocused();
      await summary.press("Enter");
      await expect(summary.locator("..")).toHaveAttribute("open", "");
    }
    expect(await root.evaluate((html) => html.scrollWidth)).toBe(width);

    const plato = page.locator("#plato");
    const catalogHeading = page.getByRole("heading", {
      name: "Review every external capability by rollout state.",
    });
    const rollout = plato.getByText("Available with clinic setup", { exact: true });
    for (const node of [
      catalogHeading,
      rollout,
      ...(await plato.getByRole("link", { name: "Request a connection assessment" }).all()),
    ]) {
      const fit = await node.evaluate((e) => {
        const left = e.getBoundingClientRect().left;
        const right = e.getBoundingClientRect().right;
        return left >= 0 && right <= window.innerWidth && e.scrollWidth <= e.clientWidth;
      });
      expect(fit).toBe(true);
    }
  });
}
