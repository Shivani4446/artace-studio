import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/exhibition");
  await page.waitForLoadState("networkidle").catch(() => {});
});

test("scrolling walks up to our four paintings, which can be picked", async ({ page }) => {
  const walk = page.getByTestId("gallery-walk");
  await walk.evaluate((node) => window.scrollTo(0, (node as HTMLElement).offsetHeight - window.innerHeight));
  await expect(walk.getByText("These four are ours")).toBeVisible();
  await walk.getByRole("button", { name: "Shri Krishna" }).click();
  await expect(walk.getByRole("heading", { name: "Shri Krishna" })).toBeVisible();
  await expect(walk.getByRole("link", { name: "View painting" })).toHaveAttribute("href", "/shop/shri-krishna-canvas-painting-india");
});

test("a longer wall holds more paintings and goes into the WhatsApp message", async ({ page }) => {
  const plan = page.locator("#plan");
  await expect(plan.getByText("Room for about 3 paintings")).toBeVisible();
  await plan.getByRole("slider").fill("30");
  await expect(plan.getByText("Room for about 6 paintings")).toBeVisible();
  await plan.getByText("Private event").click();
  await expect(plan.getByRole("link", { name: "Send us this wall" })).toHaveAttribute("href", /private%20event.*30%20feet.*6%20paintings/);
});

test("the page names Rajkot, not Ahmedabad, as the venue", async ({ page }) => {
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Rajkot");
  await expect(page.getByText("Shyamaprasad Art Gallery, Race Course, Rajkot")).toBeVisible();
});
