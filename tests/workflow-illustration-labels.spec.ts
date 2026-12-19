import { expect, test } from "@playwright/test";

test("the case study marks illustrative screens as samples without changing their pilot scope", async ({
  page,
}) => {
  await page.goto("/customers/dfi-synergy/");
  const main = page.locator("main");
  await expect(main.getByText("Sample", { exact: true })).toHaveCount(3);
  await expect(main.getByText("Live demo", { exact: true })).toHaveCount(0);
  await expect(main.getByText("Reviewed checkout · included in this pilot")).toBeVisible();
  await expect(
    main.getByText("Odontogram · product illustration, outside this pilot"),
  ).toBeVisible();
  await expect(main.getByText("Sample Dental Clinic · synthetic data")).toBeVisible();
});

test("desktop workflow illustrations use sample labels separately from availability", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/workflows/");
  const catalog = page.getByTestId("desktop-workflow-catalog");
  await expect(catalog.getByText("Sample", { exact: true })).toHaveCount(3);
  await expect(catalog.getByText("Live demo", { exact: true })).toHaveCount(0);
});
