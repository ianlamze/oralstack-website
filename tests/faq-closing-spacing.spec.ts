import { expect, test } from "@playwright/test";

for (const [width, scale, stacks] of [
  [390, 1, true],
  [820, 1, false],
  [1440, 1, false],
  [320, 2, true],
  [820, 2, true],
  [1440, 2, true],
] as const) {
  test(`FAQ keeps follow-up actions together at ${width}px and ${scale}x`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/faq/");
    await page.locator("html").evaluate(async (html, factor) => {
      html.style.setProperty("--site-type-scale", String(factor));
      await document.fonts.ready;
    }, scale);
    const last = page.locator("main details").last();
    const summary = last.locator("summary");
    const card = page.getByTestId("faq-closing-card");
    const walkthrough = card.getByRole("link", { name: "Request a walkthrough" });
    const question = card.getByRole("link", { name: "Ask a clinic-specific question" });
    await expect(walkthrough).toHaveAttribute("href", "/book-a-demo/?source=faq&start=exploring");
    await expect(question).toHaveAttribute("href", "/contact/?intent=question&source=faq#request");
    await summary.focus();
    await page.keyboard.press("Enter");
    await expect(last).toHaveAttribute("open", "");
    await page.keyboard.press("Enter");
    await expect(last).not.toHaveAttribute("open", "");
    await page.keyboard.press("Tab");
    await expect(walkthrough).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(question).toBeFocused();
    await expect(question).toBeInViewport({ ratio: 0.99 });
    expect(await question.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe("solid");
    const layout = await card.evaluate((el) => {
      const box = (target: Element | null) => {
        if (!target) throw new Error("Missing element");
        return target.getBoundingClientRect().toJSON();
      };
      const all = document.querySelectorAll("main details");
      return {
        last: box(all[all.length - 1]),
        card: box(el),
        copy: box(el.children[0]),
        actions: box(el.children[1]),
        footer: box(document.querySelector("footer")),
        viewport: document.documentElement.scrollWidth,
        links: [...el.querySelectorAll("a")].map((a) => {
          const range = document.createRange();
          range.selectNodeContents(a);
          return { box: box(a), lines: [...range.getClientRects()].map((r) => r.toJSON()) };
        }),
      };
    });
    expect(layout.viewport).toBe(width);
    expect(layout.card.top - layout.last.bottom).toBe(width >= 768 ? 56 : 40);
    expect(layout.footer.top - layout.card.bottom).toBe(width >= 768 ? 64 : 48);
    expect(Math.abs(layout.last.right - layout.card.right)).toBeLessThan(1);
    if (stacks) expect(layout.actions.top - layout.copy.bottom).toBeGreaterThanOrEqual(24);
    else expect(layout.actions.left - layout.copy.right).toBeGreaterThanOrEqual(32);
    for (const link of layout.links) {
      expect(link.box.height).toBeGreaterThanOrEqual(44);
      for (const line of link.lines) {
        expect(line.left).toBeGreaterThan(link.box.left);
        expect(line.right).toBeLessThan(link.box.right);
      }
    }
  });
}
