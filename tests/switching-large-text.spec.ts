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
