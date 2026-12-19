import { expect, test } from "@playwright/test";

test("widening through the desktop breakpoint releases the open mobile drawer", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1023, height: 750 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/workflows/");
  const header = page.locator("body > header");
  const drawer = page.locator("#mobile-drawer");
  const toggle = header.getByRole("button", { name: "Open menu", exact: true });
  const home = header.getByRole("link", { name: "Oralstack home", exact: true });
  await page.evaluate(() => {
    window.scrollTo(0, 360);
    document.body.style.overflow = "auto";
  });
  await toggle.click();
  await expect(drawer.getByRole("button", { name: "Close menu", exact: true })).toBeFocused();
  await expect(page.locator("body")).toHaveCSS("overflow", "hidden");
  const scroll = await page.evaluate(() => window.scrollY);
  expect(scroll).toBeGreaterThan(0);
  await page.setViewportSize({ width: 1024, height: 750 });
  await expect(drawer).toHaveCount(0);
  await expect(page.locator("body")).toHaveCSS("overflow", "auto");
  await expect(home).toBeFocused();
  expect(await page.evaluate(() => window.scrollY)).toBe(scroll);
  await page.keyboard.press("Tab");
  await expect(header.getByRole("button", { name: "Product", exact: true })).toBeFocused();
  await page.mouse.wheel(0, 150);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(scroll);
  await page.setViewportSize({ width: 1023, height: 750 });
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(drawer).toHaveCount(0);
  await toggle.click();
  await expect(drawer.getByRole("button", { name: "Close menu", exact: true })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await expect(drawer).toHaveCount(0);
  await expect(page.locator("body")).toHaveCSS("overflow", "auto");
});

test("the breakpoint does not move focus already on visible content", async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 750 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const drawer = page.locator("#mobile-drawer");
  await page.getByRole("button", { name: "Open menu", exact: true }).click();
  await expect(drawer.getByRole("button", { name: "Close menu", exact: true })).toBeFocused();
  const visible = page.locator("main").getByRole("link", { name: "Request a walkthrough" }).first();
  await visible.evaluate((link) => link.focus({ preventScroll: true }));
  await expect(visible).toBeFocused();
  await page.setViewportSize({ width: 1152, height: 750 });
  await expect(drawer).toHaveCount(0);
  await expect(visible).toBeFocused();
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
});
