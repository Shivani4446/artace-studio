import { test, expect } from "@playwright/test";
import { mockRazorpayWidget, mockUploadImage, mockCustomPortraitsApi } from "./mocks";

// Smoke test for the Custom Portraits deposit flow (suggestion.md, section
// 2.3) — a guest checkout, unlike the main cart flow, so no session mock is
// needed. Same hermetic-mocking approach as checkout.spec.ts: the reference
// photo upload, the deposit order creation, and Razorpay are all stubbed;
// /api/checkout/verify is reused as-is (this flow shares that exact
// endpoint with the main checkout — see lib/api-route-handlers/checkout).
test.describe("Custom Portraits deposit", () => {
  test("completes a deposit payment end-to-end with a mocked payment", async ({ page }) => {
    await mockRazorpayWidget(page);
    await mockUploadImage(page);
    await mockCustomPortraitsApi(page);
    await page.route("**/api/checkout/verify", (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ success: true }) })
    );

    await page.goto("/custom-portraits");

    // Upload a reference photo — required before submit is allowed.
    await page
      .locator('input[type="file"]')
      .first()
      .setInputFiles({
        name: "reference.jpg",
        mimeType: "image/jpeg",
        buffer: Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0x10, 0x4a, 0x46, 0x49, 0x46]),
      });

    // The photo added in the hero carries through to the estimator's steps.
    await page.getByRole("button", { name: "Next: your photo" }).click();
    await expect(page.getByRole("button", { name: "Remove reference.jpg" })).toBeVisible();
    await page.getByRole("button", { name: "Next: your details" }).click();

    await page.getByPlaceholder("Enter your name").fill("Test User");
    await page.getByPlaceholder("you@email.com").fill("test@example.com");
    await page.getByPlaceholder("+91 00000 00000").fill("9999999999");

    const payButton = page.getByRole("button", { name: /Pay ₹[\d,]+ & Confirm My Portrait/ });
    await expect(payButton).toBeEnabled({ timeout: 15_000 });

    const orderRequest = page.waitForRequest(
      (req) => req.url().includes("/api/custom-portraits") && req.method() === "POST"
    );
    const verifyRequest = page.waitForRequest(
      (req) => req.url().includes("/api/checkout/verify") && req.method() === "POST"
    );

    await payButton.click();

    const orderReq = await orderRequest;
    const orderBody = orderReq.postDataJSON();
    expect(orderBody.name).toBe("Test User");
    expect(orderBody.referenceImages).toHaveLength(1);

    const verifyReq = await verifyRequest;
    expect(verifyReq.postDataJSON().orderId).toBe(999002);

    await expect(page.getByText("Your Portrait Request Is Confirmed!")).toBeVisible({ timeout: 10_000 });
    await expect(page.getByText("Order #999002")).toBeVisible();
  });

  test("applies a site offer code to the full price and rejects unknown codes", async ({ page }) => {
    await page.goto("/custom-portraits");
    await page.getByRole("button", { name: "Have a discount code?" }).click();
    const input = page.getByLabel("Discount code");

    await input.fill("NOPE");
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(page.getByText("That code isn't valid for custom portraits.")).toBeVisible();

    await input.fill("artace15");
    await input.press("Enter");
    await expect(page.getByText("ARTACE15 applied, 15% off")).toBeVisible();
    // Single portrait at 12" x 12": 4,500 less 15% is 3,825, and 10% of that is 383.
    await expect(page.locator("#estimator").getByText("₹3,825")).toBeVisible();
    await expect(page.locator("#estimator").getByText("₹383", { exact: true })).toBeVisible();
  });

  test("size guide fills the estimator, and large sizes cost less than straight area pricing", async ({ page }) => {
    await page.goto("/custom-portraits");
    const guide = page.locator("#portrait-match");
    const estimator = page.locator("#estimator");

    await guide.getByRole("button", { name: "One person" }).click();
    await guide.getByRole("button", { name: "Above the sofa" }).click();
    await expect(guide.getByText("₹17,250 in total")).toBeVisible();

    await guide.getByRole("button", { name: "Up to ₹12,500" }).click();
    await expect(guide.getByText("₹10,250 in total")).toBeVisible();
    await expect(guide.getByText(/A larger size would fill the wall better/)).toBeVisible();

    await guide.getByRole("button", { name: "Use this size" }).click();
    await expect(estimator.getByRole("button", { name: /18" x 24"/ })).toHaveAttribute("aria-pressed", "true");
    await expect(estimator.getByText("₹1,025", { exact: true })).toBeVisible();
    // Total = today's deposit plus the balance.
    await expect(estimator.getByText("₹9,225")).toBeVisible();
  });

  test("size guide replaces a typed custom size", async ({ page }) => {
    await page.goto("/custom-portraits");
    const estimator = page.locator("#estimator");
    await estimator.getByRole("button", { name: "Custom size" }).click();
    await estimator.getByLabel("Width (inches)").fill("30");
    await page.locator("#portrait-match").getByRole("button", { name: "Use this size" }).click();
    await expect(estimator.getByLabel("Width (inches)")).toHaveCount(0);
    await expect(estimator.getByRole("button", { name: /16" x 20"/ })).toHaveAttribute("aria-pressed", "true");
  });
});
