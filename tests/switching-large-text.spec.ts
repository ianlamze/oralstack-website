import { expect, test } from "@playwright/test";

test("Switching rollout stays inside 320px at doubled site text without scripts", async ({
  browser,
}) => {
  const page = await browser.newPage({
    viewport: { width: 320, height: 850 },
    javaScriptEnabled: false,
    reducedMotion: "reduce",
  });
  try {
    await page.goto("/switching/");
    await page.locator("html").evaluate(async (html) => {
      html.style.setProperty("--site-type-scale", "2");
      await document.fonts.ready;
    });
    const rollout = page.getByRole("link", { name: "Plan the clinic rollout →", exact: true });
    await expect(rollout).toHaveAttribute(
      "href",
      "/contact/?intent=migration&source=switching&start=exploring#request",
    );
    expect(await page.locator("html").evaluate((html) => html.scrollWidth)).toBe(320);
    await rollout.focus();
    await expect(rollout).toBeFocused();
    await expect(rollout).toBeInViewport({ ratio: 1 });
    const first = page
      .getByRole("navigation", { name: "Choose a starting path" })
      .getByRole("link")
      .first();
    const hash = await first.getAttribute("href");
    expect(hash).toMatch(/^#/);
    await first.focus();
    await first.press("Enter");
    await expect.poll(() => new URL(page.url()).hash).toBe(hash);
    const destination = page.locator(hash ?? "missing-id");
    await expect(destination).toBeInViewport();
    const target = await destination.boundingBox();
    const header = await page.locator("body > header").boundingBox();
    expect(target && header && target.y >= header.y + header.height).toBe(true);
  } finally {
    await page.close();
  }
});

for (const width of [390, 820, 1440]) {
  test(`Switching sections stay connected and the final action stays with its copy at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("/switching/");
    await page.evaluate(() => document.fonts.ready);
    const [paths, readiness, rollout] = await page
      .locator("main > section")
      .all()
      .then((s) => s.slice(1));
    const firstHeading = await paths.locator("p").first().boundingBox();
    const lastLink = await paths.locator("article a").last().boundingBox();
    const readinessLabel = await readiness.locator("p").first().boundingBox();
    const introAction = await page.locator('main a[href^="/book-a-demo"]').boundingBox();
    const copy = await rollout.locator("p").last().boundingBox();
    const action = await rollout
      .getByRole("link", { name: "Plan the clinic rollout →" })
      .boundingBox();
    if (!firstHeading || !lastLink || !readinessLabel || !introAction || !copy || !action) {
      throw new Error("Missing switching layout landmark");
    }
    expect(firstHeading.y - introAction.y - introAction.height).toBeLessThanOrEqual(72);
    expect(readinessLabel.y - lastLink.y - lastLink.height).toBeLessThanOrEqual(
      width < 768 ? 90 : 120,
    );
    expect(action.height).toBeGreaterThanOrEqual(44);
    if (width >= 1200) {
      expect(action.x - copy.x - copy.width).toBeGreaterThanOrEqual(24);
      expect(action.x - copy.x - copy.width).toBeLessThanOrEqual(64);
    } else {
      expect(action.x).toBeCloseTo(copy.x, 0);
      expect(action.y - copy.y - copy.height).toBeLessThanOrEqual(32);
    }
  });
}
