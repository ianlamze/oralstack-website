import { expect, test } from "@playwright/test";

test.use({ javaScriptEnabled: false });

for (const { route, source, headingText, demoLabel, proposalLabel } of [
  {
    route: "/for-multi-clinic/",
    source: "clinic-group",
    headingText: "Scope a clinic-group pilot.",
    demoLabel: "Or book a 30-minute demo first →",
    proposalLabel: "Request pilot proposal →",
  },
  {
    route: "/for-solo-clinics/",
    source: "solo-clinic",
    headingText: "Scope the first workflow for your clinic.",
    demoLabel: "Or request a 30-minute walkthrough first →",
    proposalLabel: "Request a pilot proposal →",
  },
]) {
  for (const { width, scale, stacked } of [
    { width: 320, scale: 2, stacked: true },
    { width: 390, scale: 1, stacked: true },
    { width: 820, scale: 1, stacked: false },
    { width: 820, scale: 2, stacked: true },
    { width: 1440, scale: 1, stacked: false },
  ]) {
    test(`${source} pilot actions stay readable and nearby at ${width}px and ${scale}x`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 850 });
      await page.goto(route);
      await page.locator("html").evaluate(async (root, scale) => {
        root.style.setProperty("--site-type-scale", String(scale));
        await document.fonts.ready;
      }, scale);
      const heading = page.getByRole("heading", { name: headingText });
      const section = heading.locator("xpath=ancestor::section");
      const demo = section.getByRole("link", { name: demoLabel });
      const proposal = section.getByRole("link", { name: proposalLabel });
      await expect(demo).toHaveAttribute("href", `/book-a-demo/?source=${source}`);
      await expect(proposal).toHaveAttribute(
        "href",
        `/contact/?intent=pilot&source=${source}#request`,
      );
      const result = await proposal.evaluate((cta) => {
        const card = cta.parentElement?.parentElement;
        const copy = card?.firstElementChild;
        const endLabels = card?.querySelectorAll("a .whitespace-nowrap");
        const footer = document.querySelector("footer");
        if (!card || !copy || endLabels?.length !== 2 || !footer)
          throw new Error("Expected the full pilot card");
        const c = copy.getBoundingClientRect();
        const b = cta.getBoundingClientRect();
        return {
          sameLine: [...endLabels].every((end) => {
            const range = document.createRange();
            range.selectNodeContents(end);
            return new Set([...range.getClientRects()].map((r) => r.top)).size === 1;
          }),
          stacked: b.top >= c.bottom,
          gap: b.top >= c.bottom ? b.top - c.bottom : b.left - c.right,
          footerGap: footer.getBoundingClientRect().top - card.getBoundingClientRect().bottom,
          outside:
            b.right > card.getBoundingClientRect().right ||
            document.documentElement.scrollWidth > innerWidth,
          height: b.height,
        };
      });
      expect(result.stacked).toBe(stacked);
      expect(result.gap).toBeGreaterThanOrEqual(16);
      expect(result.gap).toBeLessThanOrEqual(40);
      expect(result.footerGap).toBe(width < 768 ? 48 : 64);
      expect(result.sameLine).toBe(true);
      expect(result.outside).toBe(false);
      expect(result.height).toBeGreaterThanOrEqual(44);
      if (scale === 2) {
        await demo.focus();
        await page.keyboard.press("Tab");
        await expect(proposal).toBeFocused();
      }
    });
  }
}
