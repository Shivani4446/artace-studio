import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/reviews");
  await page.waitForLoadState("networkidle").catch(() => {});
});

test("picking a worry highlights the lines that answer it", async ({ page }) => {
  const wall = page.locator("#reviews");
  await wall.getByRole("button", { name: "Will it arrive safely?" }).click();
  await expect(wall.getByText("2 of these 8 reviews speak to this.")).toBeVisible();
  await expect(wall.locator("mark")).toHaveText(["all the packaging is very neatly done with goodies also", "secure packaging"]);
  await expect(wall.locator("li").first()).toContainText("24Bites");
});

test("the return checker follows the return policy", async ({ page }) => {
  const returns = page.locator("#returns");
  await expect(returns.getByText("Yes, you can return it")).toBeVisible();
  await returns.getByText("Framed", { exact: true }).click();
  await returns.getByText("Another country").click();
  await expect(returns.getByText("We can't take back framed paintings or international orders.")).toBeVisible();
});

test("the hero changes painting and links to it", async ({ page }) => {
  const hero = page.locator("#reviews-hero");
  await hero.getByRole("button", { name: "Ritesh Patil on Shankar Maharaj" }).click();
  const slide = hero.locator('[data-active="true"]');
  await expect(slide).toContainText("such a affordable rates");
  await expect(slide.getByRole("link", { name: /View painting/ })).toHaveAttribute("href", "/shop/shankar-maharaj-canvas-painting");
  await expect(slide.getByRole("img")).toBeVisible();
});
