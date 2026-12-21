import { expect, test } from "@playwright/test";

for (const [width, scale, columns] of [
  [320, 2, 1],
  [390, 1, 1],
  [820, 1, 2],
  [820, 2, 1],
  [1440, 1, 2],
  [1440, 2, 2],
]) {
  test(`Controlled rollouts stay readable at ${width}px and ${scale}x`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/tools/");
    await page.locator("html").evaluate(async (root, typeScale) => {
      root.style.setProperty("--site-type-scale", String(typeScale));
      await document.fonts.ready;
    }, scale);

    const jump = page
      .getByRole("navigation", { name: "Feature categories" })
      .getByRole("link", { name: "Controlled rollouts" });
    await expect(jump).toHaveAttribute("href", "#controlled-rollouts");
    await jump.focus();
    await jump.press("Enter");
    await expect(page).toHaveURL(/\/tools\/#controlled-rollouts$/);
    const rollout = page.locator("#controlled-rollouts");
    await expect(rollout).toBeFocused();
    await expect(
      rollout.getByRole("heading", { name: "Built or prototyped does not mean enabled." }),
    ).toBeVisible();
    await expect(rollout.getByRole("listitem")).toHaveCount(6);

    const layout = await rollout.evaluate((section) => {
      const rect = (el: Element) => el.getBoundingClientRect();
      const card = section.firstElementChild!;
      const list = section.querySelector("ul")!;
      const items = [...list.children];
      const marker = items[0].firstElementChild!;
      const line = Number.parseFloat(getComputedStyle(items[0]).lineHeight);
      const center = rect(marker).top + rect(marker).height / 2 - rect(items[0]).top;
      const textFits = items.every((item) => {
        const text = item.lastElementChild!;
        const bounds = rect(text);
        const range = document.createRange();
        range.selectNodeContents(text);
        const lines = [...range.getClientRects()];
        return (
          lines.length > 0 &&
          lines.every(
            (line) =>
              line.left >= bounds.left - 1 &&
              line.right <= bounds.right + 1 &&
              line.top >= bounds.top - 1 &&
              line.bottom <= bounds.bottom + 1,
          )
        );
      });
      return {
        textFits,
        columns: new Set(items.map((item) => Math.round(rect(item).left))).size,
        outerGap: rect(card).top - rect(section.previousElementSibling!.firstElementChild!).bottom,
        footerGap: rect(document.querySelector("footer")!).top - rect(card).bottom,
        markerOnFirstLine: center >= line * 0.35 && center <= line * 0.65,
        scrollWidth: document.documentElement.scrollWidth,
      };
    });
    expect(layout).toEqual({
      columns,
      textFits: true,
      outerGap: width < 768 ? 32 : 40,
      footerGap: width < 768 ? 48 : 64,
      markerOnFirstLine: true,
      scrollWidth: width,
    });
  });
}
