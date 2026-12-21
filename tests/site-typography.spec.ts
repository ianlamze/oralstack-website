import { expect, test } from "@playwright/test";

// The sitemap has the main public routes. Tools is a published guide not
// indexed there, and the exported 404 uses the public layout too.
test("every published page responds to the single site type scale", async ({ page, request }) => {
  const response = await request.get("/sitemap.xml");
  expect(response.ok()).toBe(true);
  const paths = [...(await response.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (match) => new URL(match[1]).pathname,
  );
  expect(paths).toContain("/customers/");
  const routes = new Set([...paths, "/tools/", "/404/"]);

  for (const path of routes) {
    await page.goto(path, { waitUntil: "domcontentloaded" });
    const samples = await page.evaluate(() => {
      const main = document.querySelector("main");
      const heading = main?.querySelector("h1");
      if (!main || !heading) return null;
      const paragraph = Array.from(main.querySelectorAll("p")).find(
        (element) =>
          (element.textContent?.trim().length ?? 0) > 42 && element.getClientRects().length,
      );
      if (!paragraph) return null;
      const size = (element: Element) => Number.parseFloat(getComputedStyle(element).fontSize);
      const before = [size(heading), size(paragraph)];
      document.documentElement.style.setProperty("--site-type-scale", "1.15");
      const after = [size(heading), size(paragraph)];
      return { before, after };
    });
    expect(samples, `heading and body sample on ${path}`).not.toBeNull();
    if (!samples) continue;
    for (const [index, before] of samples.before.entries()) {
      expect(samples.after[index], `${path}, sample ${index}`).toBeCloseTo(before * 1.15, 1);
    }
  }
});
