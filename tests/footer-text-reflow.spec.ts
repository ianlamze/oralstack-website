import { expect, test } from "@playwright/test";

const footerLinks = [
  "/workflows#run-the-day",
  "/workflows#patient-care",
  "/workflows#checkout-money",
  "/workflows#patient-access",
  "/workflows#clinic-operations",
  "/workflows#insights",
  "/workflows#organization-security",
  "/customers",
  "/switching",
  "/integrations",
  "/pricing",
  "/for-solo-clinics",
  "/for-multi-clinic",
  "/changelog",
  "/faq",
  "/security",
  "/status",
  "/accessibility",
  "/privacy",
  "/terms",
  "/about",
  "/contact",
];

for (const { width, site, body, columns, route } of [
  { width: 390, site: 1, body: 1, columns: 1, route: "/pricing/" },
  { width: 820, site: 1, body: 1, columns: 4, route: "/pricing/" },
  { width: 1440, site: 1, body: 1, columns: 4, route: "/pricing/" },
  { width: 320, site: 2, body: 1, columns: 1, route: "/pricing/" },
  { width: 768, site: 2, body: 1, columns: 2, route: "/pricing/" },
  { width: 820, site: 2, body: 1, columns: 2, route: "/pricing/" },
  { width: 820, site: 1, body: 2, columns: 2, route: "/" },
  { width: 1024, site: 2, body: 1, columns: 2, route: "/pricing/" },
  { width: 1440, site: 2, body: 1, columns: 4, route: "/pricing/" },
]) {
  test(`footer fits ${columns} columns at ${width}px on ${route} with ${site}x site and ${body}x body text`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(route);
    await page.locator("html").evaluate(
      async (el, scales) => {
        el.style.setProperty("--site-type-scale", String(scales.site));
        el.style.setProperty("--site-body-scale", String(scales.body));
        await document.fonts.ready;
      },
      { site, body },
    );
    const footer = page.getByRole("contentinfo");
    const links = footer.getByRole("link");
    expect(await links.evaluateAll((items) => items.map((e) => e.getAttribute("href")))).toEqual(
      footerLinks,
    );
    const metrics = await footer.locator(".site-footer-columns").evaluate((grid) => {
      const outliers: string[] = [];
      for (const group of grid.children) {
        const { left, right } = group.getBoundingClientRect();
        for (const item of group.querySelectorAll("p, a")) {
          const r = document.createRange();
          r.selectNodeContents(item);
          if (
            [...r.getClientRects()].some((line) => line.left < left - 1 || line.right > right + 1)
          ) {
            outliers.push(item.textContent ?? "");
          }
        }
      }
      return {
        columns: getComputedStyle(grid).gridTemplateColumns.split(" ").length,
        outliers,
        scrollWidth: document.documentElement.scrollWidth,
      };
    });
    expect(metrics).toEqual({ columns, outliers: [], scrollWidth: width });
    if (width === 820 && site * body === 2) {
      await links.nth(6).focus();
      await page.keyboard.press("Tab");
      await expect(links.nth(7)).toBeFocused();
      await links.nth(14).focus();
      await page.keyboard.press("Tab");
      await expect(links.nth(15)).toBeFocused();
    }
  });
}
