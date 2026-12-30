import { test, expect } from "@playwright/test";

test.describe("Art care guide", () => {
  test("wiping sideways cleans the painting", async ({ page }) => {
    await page.goto("/art-care");
    const canvas = page.locator("canvas");
    await expect(page.getByText("Go on, wipe the dust off.")).toBeVisible();
    const box = (await canvas.boundingBox())!;
    for (let y = 0.05; y < 1; y += 0.12) {
      await page.mouse.move(box.x + 4, box.y + box.height * y);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width - 4, box.y + box.height * y, { steps: 6 });
      await page.mouse.up();
      if (await page.getByText("That's all it takes").isVisible()) break;
    }
    await expect(page.getByText("That's all it takes, about once a month.")).toBeVisible();
    await page.getByRole("button", { name: "Make it dusty" }).click();
    await expect(page.getByRole("button", { name: "Wipe it for me" })).toBeVisible();
  });

  test("the calendar and the room give the right advice", async ({ page }) => {
    await page.goto("/art-care");
    await page.getByRole("button", { name: "July, monsoon" }).click();
    await expect(page.getByText("Look behind the frame")).toBeVisible();
    await page.getByRole("button", { name: "January", exact: true }).click();
    await expect(page.getByText("Look behind the frame")).toHaveCount(0);
    await page.getByText("On an inside wall").click();
    await expect(page.getByText("A good home for it")).toBeVisible();
  });
});

test.describe("About page", () => {
  test("introduces the founders and links onward", async ({ page }) => {
    await page.goto("/about-us");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Artace Studio began in 2010");
    await expect(page.getByRole("link", { name: "Visit us in Pune" })).toHaveAttribute("href", "/contact-us#visit");
    await expect(page.getByRole("link", { name: /Madhubani/ }).last()).toHaveAttribute("href", "/collections/madhubani-art");
  });
});
