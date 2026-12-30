import { expect, test, type Locator } from "@playwright/test";
import { seedCart } from "./mocks";

const LOGOS = 6;

const expectLogos = async (strip: Locator) => {
  await expect(strip.getByRole("listitem")).toHaveCount(LOGOS);
  await strip.scrollIntoViewIfNeeded();
  await expect
    .poll(() => strip.locator("img").evaluateAll((images) => images.filter((image) => (image as HTMLImageElement).naturalWidth > 0).length), { timeout: 10_000 })
    .toBe(LOGOS);
};

for (const path of ["/", "/shop", "/rooms", "/collections/radha-krishna-paintings", "/custom-portraits", "/custom-order", "/corporate-bulk-orders"]) {
  test(`${path} shows all six delivery partners`, async ({ page }) => {
    await page.goto(path);
    await expectLogos(page.getByRole("region", { name: "Packed in Pune, delivered by names you know" }));
  });
}

test("the cart and checkout show them, but not for orders outside India", async ({ page }) => {
  await seedCart(page);
  await page.goto("/cart");
  const strip = page.getByTestId("shipping-partners");
  await expectLogos(strip);
  await page.goto("/checkout");
  await expectLogos(strip);
  await page.getByTitle(/Two-letter country code/).fill("US");
  await expect(strip).toHaveCount(0);
});
