import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/team");
  await page.waitForLoadState("networkidle").catch(() => {});
});

test("choosing each person paints their portrait in", async ({ page }) => {
  const triptych = page.getByTestId("triptych");
  await triptych.getByRole("button", { name: "Sahil Mahalley, Co-founder" }).click();
  await triptych.getByRole("button", { name: "Shivani Sank, Tech Head" }).click();
  await expect(triptych.locator('svg[data-painted="true"]')).toHaveCount(3);
  await expect(triptych.getByText("That's all three of us.")).toBeVisible();
});

test("the order steps say who looks after each one", async ({ page }) => {
  const step = page.getByRole("button", { name: "You place the order" });
  await step.click();
  await expect(step).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByText("Shivani builds the checkout and keeps it steady")).toBeVisible();
});

test("the painting can be varnished", async ({ page }) => {
  await page.getByRole("slider", { name: "Varnish the painting" }).fill("100");
  await expect(page.getByText("Finished. That's what a clear coat does.")).toBeVisible();
});

test("portraits carry no watermark", async ({ page }) => {
  await expect(page.locator("main .artace-watermark")).toHaveCount(0);
});
