import { expect, test } from "@playwright/test";

for (const mode of ["disabled", "blocked"] as const) {
  test(`status request has native email when scripts are ${mode}`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({
      baseURL,
      javaScriptEnabled: mode !== "disabled",
      viewport: { width: mode === "disabled" ? 390 : 820, height: 900 },
    });
    try {
      if (mode === "blocked") await context.route("**/_next/**/*.js", (route) => route.abort());
      const page = await context.newPage();
      await page.goto("/status/");
      await page.getByRole("link", { name: "Request current confirmation" }).click();
      await expect(page).toHaveURL(
        /\/contact\/\?intent=security&source=status&request=deployment-status#request$/,
      );
      const request = page.locator("#request");
      await expect(request.getByRole("tab")).toHaveCount(0);
      await expect(request.locator("form")).toBeHidden();
      await expect(request.locator("[inert] form")).toHaveCount(1);
      const email = request.getByRole("link", { name: "email us about your request" });
      await expect(email).toHaveAttribute("href", "mailto:hello@oralstack.com");
      await expect(email).toBeInViewport();
      await expect(request.locator("noscript a")).toHaveCount(mode === "disabled" ? 1 : 0);
      if (mode === "disabled") {
        await expect(request.locator("noscript a")).toHaveAttribute(
          "href",
          "mailto:hello@oralstack.com",
        );
      }
      await expect(request).toContainText("Current deployment confirmation");
      await expect(request).toContainText("Do not include patient, clinical, credential");
    } finally {
      await context.close();
    }
  });
}

test("a delayed contact form opens directly on the requested intent and keeps email focus", async ({
  page,
}) => {
  let release = () => {};
  const scripts = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/_next/**/*.js", async (route) => {
    await scripts;
    await route.continue();
  });
  try {
    await page.goto("/contact/?intent=security&source=status&request=deployment-status#request", {
      waitUntil: "commit",
    });
    const request = page.locator("#request");
    const email = request.getByRole("link", { name: "email us about your request" });
    await expect(request.getByTestId("contact-request-fallback")).toBeVisible();
    // Give the browser time to finish scrolling to the #request fragment before
    // simulating the user's focus, so native anchor handling cannot race the test.
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
    await email.focus();
    await expect(email).toBeFocused();
    release();
    await expect(
      request.getByRole("tab", { name: "Security review", selected: true }),
    ).toBeVisible();
    await expect(request.getByLabel("What do you need?")).toHaveValue("deployment-status");
    await expect(request.getByTestId("request-context")).toContainText(
      "Capability status snapshot",
    );
    await expect(request.getByTestId("contact-request-fallback")).toHaveCount(0);
    await expect(email).toBeFocused();
  } finally {
    release();
  }
});
