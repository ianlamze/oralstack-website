import { expect, test } from "@playwright/test";

for (const width of [390, 820, 1152]) {
  test(`compact workflow steps keep focus at both ends at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/workflows/#insights");
    const nav = page.getByRole("navigation", { name: "Workflow sections", exact: true });
    const chooser = nav.getByRole("combobox", { name: "Choose a workflow section" });
    const previous = nav.getByRole("button", { name: "Previous workflow" });
    const next = nav.getByRole("button", { name: "Next workflow" });
    await expect(chooser).toHaveValue("insights");
    await next.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#organization-security$/);
    await expect(chooser).toHaveValue("organization-security");
    await expect(next).toBeDisabled();
    await expect(next).toBeFocused();
    await expect(next).toHaveCSS("opacity", "1");
    await expect(next.locator("svg")).toHaveCSS("opacity", "0.35");
    await page.keyboard.press("Space");
    await expect(chooser).toHaveValue("organization-security");
    await expect(next).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(chooser).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: /01.*Run the day/ })).toBeFocused();

    await page.keyboard.press("Shift+Tab");
    await expect(chooser).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(previous).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(chooser).toHaveValue("insights");
    await expect(next).toBeEnabled();
    await page.keyboard.press("Tab");
    await expect(chooser).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(next).toBeFocused();

    await chooser.selectOption("patient-care");
    await previous.focus();
    await page.keyboard.press("Space");
    await expect(page).toHaveURL(/#run-the-day$/);
    await expect(chooser).toHaveValue("run-the-day");
    await expect(previous).toBeDisabled();
    await expect(previous).toBeFocused();
    await expect(previous).toHaveCSS("opacity", "1");
    await expect(previous.locator("svg")).toHaveCSS("opacity", "0.35");
    await page.keyboard.press("Enter");
    await expect(chooser).toHaveValue("run-the-day");
    await expect(previous).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(chooser).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(next).toBeFocused();
  });
}
