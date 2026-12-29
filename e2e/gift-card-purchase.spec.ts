import { test, expect, type Page } from "@playwright/test";
import { MOCK_RAZORPAY_ORDER, mockGiftCardBalance, mockRazorpayWidget } from "./mocks";

// The /gift-cards page itself: building, buying and checking a card.
// Redeeming one at checkout is covered in gift-cards.spec.ts.
const CODE = "ARTACE-TEST-CARD-0001";

const mockPurchase = async (page: Page, verify: Record<string, unknown>) => {
  await mockRazorpayWidget(page);
  await page.route("**/api/gift-cards", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(MOCK_RAZORPAY_ORDER) })
  );
  await page.route("**/api/checkout/verify", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(verify) })
  );
};

const fillDetails = async (page: Page) => {
  await page.getByLabel("Your name").fill("Asha");
  await page.getByLabel("Your email").fill("asha@example.com");
};

test.describe("Gift card page", () => {
  test("buys a personalised card and offers it to share and download", async ({ page }) => {
    await mockPurchase(page, { success: true, giftCardCode: CODE });
    await page.goto("/gift-cards");

    await page.getByRole("button", { name: /Start a card for Weddings/ }).click();
    const buy = page.locator("#buy");
    await expect(buy.getByLabel("Your message (Optional)")).toHaveValue(/home you're building together/);
    await expect(buy.getByRole("button", { name: "Radha Krishna" })).toHaveAttribute("aria-pressed", "true");

    await buy.getByRole("button", { name: "₹5,000", exact: true }).click();
    await buy.getByLabel("Who is it for? (Optional)").fill("Riya");
    await fillDetails(page);

    const request = page.waitForRequest((req) => req.url().endsWith("/api/gift-cards") && req.method() === "POST");
    await buy.getByRole("button", { name: "Pay ₹5,000 and get the card" }).click();
    expect((await request).postDataJSON()).toEqual({
      amount: 5000,
      purchaserName: "Asha",
      purchaserEmail: "asha@example.com",
    });

    await expect(page.getByText("Your gift card is ready!")).toBeVisible();
    const share = decodeURIComponent((await page.getByRole("link", { name: "Send on WhatsApp" }).getAttribute("href")) ?? "");
    expect(share).toContain(CODE);
    expect(share).toContain("₹5,000");
    expect(share).toContain("Riya");

    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download card" }).click();
    expect((await download).suggestedFilename()).toBe("artace-gift-card.png");
  });

  test("says so when payment succeeds but no code comes back", async ({ page }) => {
    await mockPurchase(page, { success: true });
    await page.goto("/gift-cards");
    await fillDetails(page);
    await page.getByRole("button", { name: /^Pay ₹2,500/ }).click();
    await expect(page.getByText("Payment received. Your code is on its way.")).toBeVisible();
    await expect(page.getByText(/order #999001/)).toBeVisible();
  });

  test("asks for missing details and checks a balance", async ({ page }) => {
    await mockGiftCardBalance(page, { found: true, remainingBalance: 1750 });
    await page.goto("/gift-cards");
    await page.getByRole("button", { name: /^Pay ₹2,500/ }).click();
    await expect(page.getByText("Please enter your name and email.")).toBeVisible();

    await page.getByLabel("Gift card code").fill(CODE.toLowerCase());
    await page.getByRole("button", { name: "Check balance" }).click();
    await expect(page.getByText("₹1,750")).toBeVisible();
  });
});
