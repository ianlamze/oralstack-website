import { expect, test } from "@playwright/test";

for (const { width, reducedMotion } of [
  { width: 390, reducedMotion: "no-preference" },
  { width: 820, reducedMotion: "reduce" },
  { width: 1440, reducedMotion: "no-preference" },
] as const) {
  test(`checkout illustration waits for the visitor at ${width}px with ${reducedMotion}`, async ({
    page,
    baseURL,
  }) => {
    if (!baseURL) throw new Error("A site URL is required");
    await page.setViewportSize({ width, height: 1000 });
    await page.emulateMedia({ reducedMotion });
    const site = new URL(baseURL).origin;
    const events: string[] = [];
    const blockedWrites: string[] = [];
    await page.route("**/*", async (route) => {
      const request = route.request();
      const method = request.method();
      const url = new URL(request.url());
      if (url.origin === site && method === "POST" && url.pathname === "/api/event") {
        events.push(request.postDataJSON().event);
        await route.fulfill({ status: 204 });
      } else if (method !== "GET" && method !== "HEAD") {
        blockedWrites.push(method);
        await route.abort();
      } else if (url.origin !== site) {
        await route.abort();
      } else {
        await route.continue();
      }
    });
    await page.goto("/customers/dfi-synergy/");
    const panel = page.getByText(/Reviewed checkout.*included in this pilot/).locator("..");
    const chart = page.getByText(/Odontogram.*outside this pilot/);
    const payNow = panel.getByRole("button", { name: "PayNow", exact: true });
    const take = panel.getByRole("button", { name: /^Take S\$/ });
    await panel.scrollIntoViewIfNeeded();
    await expect(panel).toBeInViewport({ ratio: 0.6 });
    await expect(chart).toBeVisible();
    await expect(take).toBeDisabled();
    // Run beyond the old 1.7s auto-payment timer; do not hover or focus the sample first.
    await page.waitForTimeout(2350);
    await expect(payNow).toBeEnabled();
    await expect(payNow).toHaveAttribute("aria-pressed", "false");
    await expect(panel.getByText(/Paid ·/)).toHaveCount(0);
    await expect(take).toBeDisabled();
    if (width === 820) {
      await page.locator("main h1").scrollIntoViewIfNeeded();
      await panel.scrollIntoViewIfNeeded();
      await page.waitForTimeout(2350);
      await expect(payNow).toBeEnabled();
      await expect(payNow).toHaveAttribute("aria-pressed", "false");
    }
    expect(events).toEqual([]);
    await payNow.focus();
    await page.keyboard.press("Enter");
    await expect(payNow).toHaveAttribute("aria-pressed", "true");
    await expect(take).toBeEnabled();
    await page.keyboard.press("Tab");
    await expect(panel.getByRole("button", { name: "Card", exact: true })).toBeFocused();
    // Confirm the simulated action is still available, without sending any live requests.
    await take.focus();
    await page.keyboard.press("Enter");
    await expect(panel.getByText(/Paid · PayNow/)).toBeVisible();
    const reset = panel.getByRole("button", { name: "Take another payment" });
    await reset.focus();
    await page.keyboard.press("Enter");
    await expect(payNow).toHaveAttribute("aria-pressed", "false");
    await expect(take).toBeDisabled();
    expect(events).toEqual(["checkout_mode_picked", "checkout_payment_taken"]);
    expect(blockedWrites).toEqual([]);
  });
}
