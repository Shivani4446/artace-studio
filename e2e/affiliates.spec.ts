import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  // The offer popup would open part-way through and cover the page.
  await page.addInitScript(() => sessionStorage.setItem("hasSeenArtaceOfferModal", "true"));
  await page.goto("/affiliates");
  await page.waitForLoadState("networkidle").catch(() => {});
});

test("the hero story plays through three friends, and can be paused and replayed", async ({ page }) => {
  test.setTimeout(60_000); // the story itself runs for about 24 seconds
  const chat = page.getByTestId("hero-chat");
  await expect(chat.getByText("Just ordered it!")).toBeVisible({ timeout: 10_000 });
  await chat.getByRole("button", { name: "Pause" }).click();
  await expect(chat.getByText("earned from 1 friend")).toBeVisible();
  await page.waitForTimeout(4500);
  await expect(chat.getByText("Just ordered it!")).toBeVisible();
  await chat.getByRole("button", { name: "Play" }).click();
  await expect(chat.getByText("earned from 3 friends")).toBeVisible({ timeout: 22_000 });
  await chat.getByRole("button", { name: "Play again" }).click();
  await expect(chat.getByText("earned so far")).toBeVisible();
});

for (const height of [650, 730, 950]) {
  test(`the hero fits a ${height}px tall laptop screen`, async ({ page }) => {
    await page.setViewportSize({ width: 1366, height });
    const hero = page.locator("main section").first();
    const button = page.getByRole("link", { name: "Apply for free" }).first();
    for (const part of [hero, button]) {
      const box = (await part.boundingBox())!;
      expect(box.y + box.height).toBeLessThanOrEqual(height + 1);
    }
  });
}

test("earnings are 10% of the price times the buyers", async ({ page }) => {
  const section = page.locator("#earnings");
  await section.getByRole("radio", { name: /Bengal Tiger/ }).check({ force: true });
  const price = Number((await section.getByText(/₹.*in our shop/).innerText()).replace(/[^\d]/g, ""));
  for (let extra = 0; extra < 2; extra += 1) await section.getByRole("button", { name: "One more" }).click();
  await expect(page.getByTestId("earnings")).toContainText(`₹${(Math.round(price * 0.1) * 3).toLocaleString("en-IN")}`);
});

test("a sale counts for 60 days, and the last link wins", async ({ page }) => {
  const day = page.locator("#order-day");
  await day.fill("60");
  await expect(page.getByText("This sale is yours")).toBeVisible();
  await day.fill("61");
  await expect(page.getByText("Just too late")).toBeVisible();
  await day.fill("45");
  await page.getByRole("checkbox", { name: /another affiliate/ }).check();
  await expect(page.getByText("This one goes to them")).toBeVisible();
});

test("every ready-made message says it earns a commission", async ({ page }) => {
  const panel = page.getByRole("tabpanel");
  for (const name of ["WhatsApp", "Instagram", "YouTube", "Blog"]) {
    await page.getByRole("tab", { name }).click();
    await expect(panel.getByText(/commission/)).toBeVisible();
  }
});

test("applying signed out leads to login and back", async ({ page }) => {
  await page.getByRole("link", { name: "Apply for free" }).first().click();
  await expect(page).toHaveURL(/\/login\?callbackUrl=%2Fdashboard%2Faffiliate/);
});
