import { expect, test } from "@playwright/test";

for (const width of [320, 390, 820, 1024, 1168]) {
  test(`Compact Workflow picker and its destination stay readable at ${width}px with double text`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/workflows/#clinic-operations");
    const catalog = page.getByTestId("mobile-workflow-catalog");
    const select = catalog.getByRole("combobox", { name: "Choose a workflow section" });
    await expect(select).toHaveValue("clinic-operations");
    await page.locator("html").evaluate(async (root) => {
      root.style.setProperty("--site-type-scale", "2");
      await document.fonts.ready;
    });
    const summary = page.locator("main summary").first();
    await summary.focus();
    await summary.press("Enter");
    await expect(summary.locator("..")).toHaveAttribute("open", "");

    const nav = catalog.getByRole("navigation", { name: "Workflow sections" });
    await select.focus();
    await select.press("ArrowUp");
    await expect(select).toHaveValue("patient-access");
    await expect(page).toHaveURL(/#patient-access$/);
    await expect(select).toBeFocused();
    await expect
      .poll(() =>
        nav.evaluate((el) => {
          const header = document.querySelector("body > header");
          const target = document.querySelector("#patient-access");
          if (!header || !target) return false;
          const bounds = el.getBoundingClientRect();
          return (
            bounds.top >= header.getBoundingClientRect().bottom &&
            target.getBoundingClientRect().top >= bounds.bottom + 4
          );
        }),
      )
      .toBe(true);

    const labelsFit = await select.evaluate((el: HTMLSelectElement) => {
      const ctx = document.createElement("canvas").getContext("2d");
      if (!ctx) return false;
      const style = getComputedStyle(el);
      ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      const available =
        el.clientWidth -
        Number.parseFloat(style.paddingLeft) -
        Number.parseFloat(style.paddingRight);
      return Array.from(el.options).every(
        (option) => ctx.measureText(option.text).width <= available,
      );
    });
    expect(labelsFit).toBe(true);
    expect(await page.locator("html").evaluate((el) => el.scrollWidth)).toBe(width);
    await expect(catalog.locator("#patient-access button").first()).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });
}
