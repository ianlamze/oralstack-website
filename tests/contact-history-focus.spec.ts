import { expect, test } from "@playwright/test";

for (const width of [390, 820, 1440]) {
  test(`contact history keeps focus on the restored tab at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    let contactPosts = 0;
    await page.route("**/api/contact", async (route) => {
      contactPosts++;
      await route.abort();
    });
    await page.goto("/contact/?intent=question#request");
    const request = page.locator("#request");
    const question = request.getByRole("tab", { name: "Quick question" });
    const switching = request.getByRole("tab", { name: "Switching & setup" });
    await question.focus();
    await page.keyboard.press("ArrowRight");
    await expect(switching).toBeFocused();
    await page.goBack();
    await expect(question).toHaveAttribute("aria-selected", "true");
    await expect(question).toBeFocused();
    await expect(question).toBeInViewport();
    await page.goForward();
    await expect(switching).toHaveAttribute("aria-selected", "true");
    await expect(switching).toBeFocused();
    await page.keyboard.press("Tab");
    const panel = request.getByRole("tabpanel", { name: "Switching & setup" });
    await expect(panel).toBeFocused();
    const input = panel.getByRole("textbox").first();
    await input.fill("Demo draft; do not send");
    await page.goBack();
    await expect(question).toBeFocused();
    await page.goForward();
    await expect(switching).toBeFocused();
    await expect(input).toHaveValue("Demo draft; do not send");
    expect(contactPosts).toBe(0);
  });
}

test("history focus recovery leaves newly chosen focus outside the tabs alone", async ({
  page,
}) => {
  await page.goto("/contact/?intent=question#request");
  const email = page.getByRole("link", { name: "email us about your request" });
  const question = page.getByRole("tab", { name: "Quick question" });
  const switching = page.getByRole("tab", { name: "Switching & setup" });
  await question.focus();
  await page.keyboard.press("ArrowRight");
  await expect(switching).toBeFocused();
  await email.evaluate((link) => {
    // Move focus after the component sees the history event, before its next frame.
    window.addEventListener("popstate", () => (link as HTMLElement).focus(), { once: true });
    history.replaceState(null, "", "?intent=question#request");
    window.dispatchEvent(new PopStateEvent("popstate"));
  });
  await expect(question).toHaveAttribute("aria-selected", "true");
  await page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
  );
  await expect(email).toBeFocused();
});
