import { expect, test } from "@playwright/test";

for (const width of [390, 820, 1440]) {
  test(`The clinic-day homepage has one filled walkthrough action and readable proof at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 910 });
    await page.goto("/", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const hero = page.locator('section[aria-labelledby="home-heading"]');
    const action = hero.getByRole("link", { name: "Request a walkthrough", exact: true });
    await expect(action).toBeInViewport({ ratio: 1 });
    await expect(hero.getByText(/Guided standalone pilot/)).toBeInViewport();
    await expect(hero.getByText("Synthetic clinic data")).toBeInViewport();
    const figure = hero.getByRole("img", { name: /synthetic patients and check-in controls/ });
    await expect(figure).toBeInViewport();
    expect(await figure.evaluate((el: HTMLImageElement) => el.currentSrc)).toContain(
      width < 1025 ? "clinic-day-check-in-close.webp" : "clinic-day-check-in-wide.webp",
    );
    if (width === 1440) {
      const link = page.locator("header").getByRole("link", { name: "Request a walkthrough" });
      const background = (node: HTMLElement) => getComputedStyle(node).backgroundColor;
      expect(await link.evaluate(background)).toBe("rgba(0, 0, 0, 0)");
      expect(await action.evaluate(background)).not.toBe("rgba(0, 0, 0, 0)");
    }
    const proof = page.locator("#customer-evidence");
    await expect(proof).toContainText("April 2026");
    await expect(proof).toContainText("This was not a standalone rollout.");
    const setup = page.getByTestId("starting-paths");
    const [proofBox, setupBox] = await Promise.all([proof.boundingBox(), setup.boundingBox()]);
    expect(proofBox && setupBox && proofBox.y < setupBox.y).toBe(true);
  });
}

test("Clinic-day workflow links remain native at doubled text without scripts", async ({
  browser,
}) => {
  const page = await browser.newPage({
    viewport: { width: 320, height: 850 },
    javaScriptEnabled: false,
    reducedMotion: "reduce",
  });
  try {
    await page.goto("/");
    const root = page.locator("html");
    await root.evaluate(async (el) => {
      el.style.setProperty("--site-type-scale", "2");
      await document.fonts.ready;
    });
    expect(await root.evaluate((el) => el.scrollWidth)).toBe(320);
    const step = page.getByRole("link", { name: /Hand off to checkout/ });
    await step.focus();
    await expect(step).toBeFocused();
    await step.press("Enter");
    await expect(page).toHaveURL(/\/workflows\/#checkout-money$/);
    const heading = page.locator("#checkout-money").getByRole("heading").first();
    await expect(heading).toBeInViewport();
  } finally {
    await page.close();
  }
});
