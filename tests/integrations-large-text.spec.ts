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

for (const [width, scale] of [
  [320, 2],
  [390, 1],
  [820, 2],
  [1440, 1],
]) {
  test(`Connections rollout actions stay with their copy at ${width}px and ${scale * 100}% text`, async ({
    browser,
  }) => {
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      javaScriptEnabled: false,
    });
    try {
      await page.goto("/integrations/");
      await page.locator("html").evaluate(async (root, textScale) => {
        root.style.setProperty("--site-type-scale", String(textScale));
        await document.fonts.ready;
      }, scale);
      const card = page.getByRole("main").locator(":scope > section").last();
      const body = card.locator("p");
      const primary = card.getByRole("link", { name: "Plan your rollout" });
      const next = card.getByRole("link", { name: "Ask about another connection" });
      await expect(primary).toHaveAttribute("href", "/switching");
      await expect(next).toHaveAttribute(
        "href",
        "/contact/?intent=question&source=integrations#request",
      );
      expect(await page.locator("html").evaluate((root) => root.scrollWidth)).toBe(width);
      for (const link of [primary, next]) {
        expect(
          await link.evaluate((el) => {
            const bounds = el.getBoundingClientRect();
            const label = el.querySelector("span");
            return (
              bounds.left >= 0 &&
              bounds.right <= innerWidth &&
              bounds.height >= 44 &&
              label &&
              label.scrollWidth <= label.clientWidth
            );
          }),
        ).toBe(true);
      }
      const [copy, action] = await Promise.all([body.boundingBox(), primary.boundingBox()]);
      if (!copy || !action) throw new Error("Missing rollout card layout");
      if (width < 1024) expect(action.y).toBeGreaterThan(copy.y + copy.height);
      else expect(action.x - (copy.x + copy.width)).toBeLessThanOrEqual(36);
      await primary.focus();
      await primary.press("Tab");
      await expect(next).toBeFocused();
    } finally {
      await page.close();
    }
  });
}
