import { expect, test } from "@playwright/test";

test.use({ javaScriptEnabled: false });

for (const { width, scale, stacked, responsibilities = 1 } of [
  { width: 320, scale: 1, stacked: true },
  { width: 320, scale: 2, stacked: true },
  { width: 390, scale: 2, stacked: true },
  { width: 390, scale: 1, stacked: false },
  { width: 643, scale: 2, stacked: true },
  { width: 644, scale: 2, stacked: false },
  { width: 659, scale: 2, stacked: false },
  { width: 660, scale: 2, stacked: false, responsibilities: 2 },
  { width: 768, scale: 2, stacked: false },
  { width: 820, scale: 2, stacked: false, responsibilities: 2 },
]) {
  test(`About disclosures keep their copy and controls usable at ${width}px and ${scale}x`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 880 });
    await page.goto("/about/");
    await page.locator("html").evaluate(async (root, scale) => {
      root.style.setProperty("--site-type-scale", String(scale));
      await document.fonts.ready;
    }, scale);
    const region = page.getByTestId("about-engagement-model");
    const steps = region.locator("details");
    const summaries = region.locator("summary");
    await expect(steps).toHaveCount(3);
    await summaries.first().focus();
    for (const [index, name] of [
      "Map the clinic day",
      "Configure and review the record boundary",
      "Train, review, and support",
    ].entries()) {
      const summary = summaries.nth(index);
      const step = steps.nth(index);
      if (index) await page.keyboard.press("Tab");
      await expect(summary).toBeFocused();
      await expect(summary.getByRole("heading")).toHaveText(name);
      if (index === 0) await page.keyboard.press("Enter");
      await expect(step).not.toHaveAttribute("open", "");
      await page.keyboard.press(index === 1 ? "Space" : "Enter");
      await expect(step).toHaveAttribute("open", "");
      await expect(step.getByText("Clinic responsibility", { exact: true })).toBeVisible();
      await expect(step.getByText("Oralstack responsibility", { exact: true })).toBeVisible();
      const fit = await summary.evaluate((e) => {
        const [badge, copy, caret] = [...e.children];
        const disclosure = e.parentElement;
        const body = e.nextElementSibling;
        const h = copy.querySelector("h3");
        if (!disclosure || !body || !h) throw new Error("Expected the step summary and body");
        const bounds = h.getBoundingClientRect();
        const a = badge.getBoundingClientRect();
        const c = caret.getBoundingClientRect();
        const stacked = bounds.top > a.bottom;
        const text = document.createRange();
        const textEls = [...copy.children, ...body.querySelectorAll("dt,dd")];
        const fitsText = textEls.every((el) => {
          text.selectNodeContents(el);
          const r = el.getBoundingClientRect();
          return [...text.getClientRects()].every(
            (t) => t.left >= r.left - 1 && t.right <= r.right + 1,
          );
        });
        const unsplitLabels = [h, ...body.querySelectorAll("dt")].every((label) => {
          const node = label.firstChild;
          if (!node) return false;
          return [...label.textContent.matchAll(/\S+/g)].every(({ 0: word, index }) => {
            text.setStart(node, index);
            text.setEnd(node, index + word.length);
            return text.getClientRects().length === 1;
          });
        });
        return {
          stacked,
          unsplitLabels,
          fitsText,
          badgeAndCaretClear: a.right < c.left,
          summaryFont: getComputedStyle(disclosure).fontSize,
          responsibilities: getComputedStyle(body).gridTemplateColumns.split(" ").length,
        };
      });
      expect(fit).toEqual({
        stacked,
        unsplitLabels: true,
        fitsText: true,
        badgeAndCaretClear: true,
        summaryFont: `${16 * scale}px`,
        responsibilities,
      });
      await expect(summary).toBeFocused();
      await page.keyboard.press(index === 1 ? "Enter" : "Space");
      await expect(step).not.toHaveAttribute("open", "");
    }
  });
}
