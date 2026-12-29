import { expect, test } from "@playwright/test";

// Room pages: archive, filters, wall preview and Vastu guide. Reads the
// public catalog only; nothing here submits a form or places an order.

test.beforeEach(async ({ page }) => {
  // Keep the cookie bar and promo popup from covering what's being tested.
  await page.addLocatorHandler(page.getByRole("button", { name: "Necessary only" }), async (button) => {
    await button.click();
  });
});

test("archive lists every room and filters them by group", async ({ page }) => {
  await page.goto("/rooms");
  const gallery = page.locator("#all-rooms");
  await expect(gallery.locator("li a")).toHaveCount(10);
  await gallery.getByRole("button", { name: /^Work/ }).click();
  await expect(gallery.locator("li a")).toHaveCount(2);
  await expect(gallery.getByRole("link", { name: /Office & Cabin/ })).toHaveAttribute("href", "/rooms/office");
});

test("art finder follows the chosen room", async ({ page }) => {
  await page.goto("/rooms");
  const finder = page.locator("#art-finder");
  await finder.getByRole("button", { name: "Meditation Room" }).click();
  await expect(finder.getByText(/for meditation room/).first()).toBeVisible();
  await expect(finder.getByRole("link", { name: /See everything for meditation room/ })).toHaveAttribute(
    "href",
    "/rooms/meditation-room"
  );
});

test("budget filter and its count agree with the grid", async ({ page }) => {
  await page.goto("/rooms/living-room");
  const section = page.locator("#paintings");
  const chip = section.getByRole("button", { name: /Above ₹15,000/ });
  const count = Number((await chip.innerText()).match(/(\d+)$/)?.[1]);
  await chip.click();
  await expect(section.locator("article")).toHaveCount(count);
});

test("wall preview resizes the painting and updates the advice", async ({ page }) => {
  await page.goto("/rooms/living-room");
  const preview = page.locator("#wall-preview");
  const scene = preview.getByTestId("wall-scene");
  await preview.getByRole("button", { name: "12″" }).click();
  await expect(preview.getByText("A little small")).toBeVisible();
  await expect(scene).toHaveAttribute("aria-label", /, 12 by /);
  await preview.getByRole("button", { name: "Peacock" }).click();
  await expect(scene).toHaveAttribute("aria-label", /Peacock wall/);
});

test("vastu guide shows the selected direction", async ({ page }) => {
  await page.goto("/rooms/bedroom");
  await expect(page.getByRole("heading", { name: "South-west wall" })).toBeVisible();
  await page.getByRole("button", { name: "North", exact: true }).click();
  await expect(page.getByRole("heading", { name: "North wall" })).toBeVisible();
});

test("unknown rooms return a 404", async ({ page }) => {
  const response = await page.goto("/rooms/not-a-room");
  expect(response?.status()).toBe(404);
});
