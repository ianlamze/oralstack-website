import { expect, test } from "@playwright/test";

for (const [width, scale, choiceColumns, sideBySide] of [
  [390, 1, 1, false],
  [820, 1, 2, false],
  [1440, 1, 2, true],
  [320, 2, 1, false],
  [820, 2, 1, false],
  [1024, 2, 1, false],
  [1440, 2, 2, false],
] as const) {
  test(`walkthrough request keeps its fields usable at ${width}px and ${scale}x`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.route("**/api/contact", (route) => route.abort());
    await page.goto("/book-a-demo/?source=faq&start=exploring");
    await page.locator("html").evaluate(async (html, factor) => {
      html.style.setProperty("--site-type-scale", String(factor));
      await document.fonts.ready;
    }, scale);
    await expect(page.getByTestId("request-context")).toContainText("FAQ evaluation guide");
    const form = page.locator("main form");
    const start = form.getByLabel("How would you like to start?");
    const focus = form.getByLabel("Start the walkthrough with");
    await expect(start).toHaveValue("exploring");
    await expect(focus).toHaveValue("general");
    await start.focus();
    await page.keyboard.press("Tab");
    await expect(focus).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(form.getByLabel("Clinic name")).toBeFocused();
    await start.selectOption("new-clinic");
    await focus.selectOption("organization-security");
    await expect(start).toHaveValue("new-clinic");
    await expect(focus).toHaveValue("organization-security");
    await expect(
      form.getByText("Organization and security will be the first workflow shown."),
    ).toBeVisible();
    const options = form.locator("details");
    const summary = options.locator("summary");
    await summary.focus();
    await page.keyboard.press("Enter");
    await expect(options).toHaveAttribute("open", "");
    await page.keyboard.press("Tab");
    await expect(form.getByLabel("Your role (optional)")).toBeFocused();
    expect(await page.locator("html").evaluate((e) => e.scrollWidth)).toBe(width);
    const g = await form.evaluate((el) => {
      const a = el.querySelector<HTMLSelectElement>("select[name=startMode]");
      const b = el.querySelector<HTMLSelectElement>("select[name=focus]");
      const aside = document.querySelector("main aside");
      if (!(a && b && aside)) throw new Error("Missing request elements");
      const box = (node: Element) => node.getBoundingClientRect().toJSON();
      const fit = (node: HTMLSelectElement) => {
        const ctx = document.createElement("canvas").getContext("2d");
        if (!ctx) throw new Error("Can't measure select text");
        const css = getComputedStyle(node);
        ctx.font = `${css.fontSize} ${css.fontFamily}`;
        return Math.max(...[...node.options].map((opt) => ctx.measureText(opt.text).width)) + 44;
      };
      return {
        form: box(el),
        aside: box(aside),
        start: box(a),
        focus: box(b),
        aFit: fit(a),
        bFit: fit(b),
      };
    });
    if (sideBySide) expect(g.aside.left).toBeGreaterThan(g.form.right);
    else expect(g.aside.top).toBeGreaterThan(g.form.bottom);
    if (choiceColumns === 2) expect(g.focus.left).toBeGreaterThan(g.start.right);
    else expect(g.focus.top).toBeGreaterThan(g.start.bottom);
    if (width >= 820) {
      expect(g.start.width).toBeGreaterThanOrEqual(g.aFit);
      expect(g.focus.width).toBeGreaterThanOrEqual(g.bFit);
    }
    await expect(form.getByRole("button", { name: "Send demo request" })).toBeEnabled();
  });
}
