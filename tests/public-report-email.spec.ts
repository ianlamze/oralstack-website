import { expect, test } from "@playwright/test";

const reportPages = [
  { path: "/accessibility/", address: "accessibility@oralstack.com", count: 2 },
  { path: "/security/", address: "security@oralstack.com", count: 1 },
];

for (const { path, address, count } of reportPages) {
  for (const javaScriptEnabled of [false, true]) {
    test(`${path} report email works with scripts ${javaScriptEnabled ? "on" : "off"}`, async ({
      browser,
      baseURL,
    }) => {
      const context = await browser.newContext({ baseURL, javaScriptEnabled });
      try {
        const page = await context.newPage();
        await page.goto(path);
        if (path === "/security/") {
          const disclosure = page.locator("#reliability summary");
          if (await disclosure.isVisible()) await disclosure.click();
        }
        const links = page.getByRole("link", { name: address, exact: true });
        await expect(links).toHaveCount(count);
        for (const link of await links.all()) {
          await expect(link).toHaveAttribute("href", `mailto:${address}`);
          await link.focus();
          await expect(link).toBeFocused();
        }
        await expect(page.locator('a[href^="/cdn-cgi/l/email-protection"]:visible')).toHaveCount(0);
      } finally {
        await context.close();
      }
    });
  }
}
