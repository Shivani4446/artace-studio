import { test, expect } from "@playwright/test";
import { mockAuthenticatedSession, mockRewardsBalance } from "./mocks";

test.describe("Artace Rewards page", () => {
  test("the passbook adds up points and lets them be used from 100", async ({ page }) => {
    await page.goto("/rewards");
    const paintings = page.getByRole("group", { name: "Tap paintings to see the points add up" }).getByRole("button");
    const pointsOf = async (index: number) => {
      const label = (await paintings.nth(index).getAttribute("aria-label")) ?? "";
      return Math.floor(Number(label.split("₹").pop()?.replace(/,/g, "")) / 100);
    };
    const [first, second, third] = [await pointsOf(0), await pointsOf(1), await pointsOf(2)];
    // The example starts short of 100, so points can't be used yet.
    await expect(page.getByText(`${first} points. ${100 - first} more and you can use them`)).toBeVisible();
    await expect(page.getByRole("button", { name: "Use the points" })).toHaveCount(0);

    await paintings.nth(1).click();
    await paintings.nth(2).click();
    const total = first + second + third;
    await expect(page.getByText(`${total} points: ₹${total} off, ready to use`)).toBeVisible();
    await page.getByRole("button", { name: "Use the points" }).click();
    await expect(page.getByText(`₹${total} came off your next order`)).toBeVisible();
  });

  test("offers combine, and points are earned on the amount paid", async ({ page }) => {
    await page.goto("/rewards");
    await expect(page.getByText("₹11,850")).toBeVisible();
    await page.getByRole("checkbox", { name: /15% discount code/ }).check();
    await page.getByRole("checkbox", { name: /gift card/ }).check();
    await expect(page.getByText("₹9,050")).toBeVisible();
    await expect(page.getByText("And you earn 90 new points on what you pay.")).toBeVisible();
  });

  test("a signed-in customer sees their own balance", async ({ page }) => {
    await mockAuthenticatedSession(page);
    await mockRewardsBalance(page, 240);
    await page.goto("/rewards");
    await expect(page.getByText("You have 240 points")).toBeVisible();
    await expect(page.getByText("That's ₹240 off your next order.")).toBeVisible();
  });
});
