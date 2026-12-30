import { test, expect } from "@playwright/test";
import { mockUploadImage } from "./mocks";

// The /custom-order brief: a lead form, so only its own API and the image
// upload are stubbed. Nothing is saved or emailed.
test.describe("Custom order brief", () => {
  test("an idea fills the brief, and the full brief is sent", async ({ page }) => {
    await mockUploadImage(page);
    await page.route("**/api/custom-order", (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true, orderId: "AASCSTM123456" }) })
    );
    await page.goto("/custom-order");
    const brief = page.locator("#brief");

    await page.getByRole("button", { name: "Start with this idea: Your family deity" }).click();
    await expect(brief.getByLabel("Describe your painting")).toHaveValue(/family deity/);
    await expect(brief.getByRole("button", { name: "Devotional" })).toHaveAttribute("aria-pressed", "true");
    await brief.locator('input[type="file"]').setInputFiles({
      name: "murti.jpg",
      mimeType: "image/jpeg",
      buffer: Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0x10, 0x4a, 0x46, 0x49, 0x46]),
    });
    await expect(brief.getByRole("button", { name: "Remove murti.jpg" })).toBeVisible();

    await brief.getByRole("button", { name: "Next: your wall" }).click();
    await expect(brief.getByRole("button", { name: "Pooja room" })).toHaveAttribute("aria-pressed", "true");
    await brief.getByRole("button", { name: "36 x 24" }).click();
    await expect(page.getByTestId("brief-scene")).toHaveAttribute("aria-label", /36 by 24 inch painting.*mandir/);
    await brief.getByRole("button", { name: "Make it tall" }).click();
    await expect(brief.getByRole("button", { name: "24 x 36" })).toHaveAttribute("aria-pressed", "true");
    await brief.getByRole("button", { name: "Earthy" }).click();
    await brief.getByRole("button", { name: "Framed" }).click();

    await brief.getByRole("button", { name: "Next: your details" }).click();
    await brief.getByRole("button", { name: "Get my quote" }).click();
    await expect(brief.getByText("Please fill in your name, email and phone number.")).toBeVisible();
    await brief.getByLabel("Full name").fill("Asha");
    await brief.getByLabel("Phone or WhatsApp").fill("9999999999");
    await brief.getByLabel("Email").fill("asha@example.com");
    await brief.getByRole("button", { name: "₹10,000 - ₹25,000" }).click();

    const request = page.waitForRequest((req) => req.url().endsWith("/api/custom-order") && req.method() === "POST");
    await brief.getByRole("button", { name: "Get my quote" }).click();
    const body = (await request).postDataJSON();
    expect(body).toMatchObject({
      name: "Asha",
      phone: "9999999999",
      size: "24 x 36 inches",
      colors: "Earthy",
      rooms: "Pooja room",
      categories: "Devotional",
      numberOfPaintings: "1",
      budgetRange: "₹10,000 - ₹25,000",
      additionalNotes: "Finish: Framed",
    });
    expect(body.referenceImages).toMatch(/^http/);
    await expect(page.getByText("AASCSTM123456")).toBeVisible();
  });

  test("needs an idea, checks a custom size, and keeps the brief if sending fails", async ({ page }) => {
    await page.route("**/api/custom-order", (route) =>
      route.fulfill({ status: 500, contentType: "application/json", body: JSON.stringify({ error: "Could not save your request." }) })
    );
    await page.goto("/custom-order");
    const brief = page.locator("#brief");

    await brief.getByRole("button", { name: "Next: your wall" }).click();
    await expect(brief.getByText(/One sentence is enough\.$/)).toBeVisible();
    await brief.getByLabel("Describe your painting").fill("A boat on the Ganga at sunrise");
    await brief.getByRole("button", { name: "Next: your wall" }).click();

    await brief.getByRole("button", { name: "My own size" }).click();
    await brief.getByLabel("Width (inches)").fill("500");
    await brief.getByRole("button", { name: "Next: your details" }).click();
    await expect(brief.getByText(/Enter a size between/)).toBeVisible();
    await brief.getByLabel("Width (inches)").fill("50");
    await brief.getByRole("button", { name: "Next: your details" }).click();

    const share = decodeURIComponent((await brief.getByRole("link", { name: "Send this on WhatsApp instead" }).getAttribute("href")) ?? "");
    expect(share).toContain("A boat on the Ganga at sunrise");
    expect(share).toContain("Size: 50 x");

    await brief.getByLabel("Full name").fill("Asha");
    await brief.getByLabel("Phone or WhatsApp").fill("9999999999");
    await brief.getByLabel("Email").fill("asha@example.com");
    await brief.getByRole("button", { name: "Get my quote" }).click();
    await expect(brief.getByText("Could not save your request.")).toBeVisible();
    await expect(brief.getByLabel("Full name")).toHaveValue("Asha");
  });
});
