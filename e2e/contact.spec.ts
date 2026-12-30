import { test, expect } from "@playwright/test";

test.describe("Contact page", () => {
  test("a linked topic shows its answer and is sent with the message", async ({ page }) => {
    await page.route("**/api/contact", (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true }) })
    );
    await page.goto("/contact-us?topic=order");
    await expect(page.getByRole("radio", { name: "An order I've placed" })).toBeChecked();
    await expect(page.getByRole("link", { name: "Track your order", exact: true }).first()).toBeVisible();

    // Nothing filled in: explains each problem and moves to the first one.
    const send = page.getByRole("button", { name: "Send message" });
    await send.click();
    await expect(page.getByText("Enter your name")).toBeVisible();
    await expect(page.getByLabel("Your name")).toBeFocused();

    await page.getByLabel("Your name").fill("Test Buyer");
    await page.locator("#contact-email").fill("buyer@example.com");
    await page.getByLabel("Order number (optional)").fill("12345");
    await page.getByLabel("Message", { exact: true }).fill("Where is my painting?");
    await page.getByRole("checkbox").check();

    const request = page.waitForRequest((req) => req.url().includes("/api/contact") && req.method() === "POST");
    await send.click();
    expect((await request).postDataJSON()).toMatchObject({
      firstName: "Test Buyer",
      email: "buyer@example.com",
      message: "Topic: An order I've placed\nOrder number: 12345\nWhere is my painting?",
      consent: true,
    });
    const thanks = page.getByRole("heading", { name: "Thank you, we have your message" });
    await expect(thanks).toBeFocused();
    await expect(thanks).toBeInViewport();
  });

  test("keeps the message and offers WhatsApp when sending fails", async ({ page }) => {
    await page.route("**/api/contact", (route) => route.fulfill({ status: 500, body: "{}" }));
    await page.goto("/contact-us");
    await page.getByLabel("Your name").fill("Test Buyer");
    await page.locator("#contact-email").fill("buyer@example.com");
    await page.getByLabel("Message", { exact: true }).fill("Do you ship to Leeds?");
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByText("Your message didn't go through.")).toBeVisible();
    await expect(page.getByLabel("Message", { exact: true })).toHaveValue("Do you ship to Leeds?");
    await expect(page.getByRole("link", { name: "Send it on WhatsApp instead" })).toHaveAttribute("href", /Leeds/);
  });

  test("shows studio hours in India and in the visitor's own time", async ({ browser }) => {
    const context = await browser.newContext({ timezoneId: "America/New_York" });
    const page = await context.newPage();
    await page.clock.setFixedTime(new Date("2027-01-15T06:00:00Z"));
    await page.goto("/contact-us");
    await expect(page.getByText("Open now, until 9 PM")).toBeVisible();
    await expect(page.getByText("It's 11:30 AM in Pune. Our hours are 10:30 PM to 10:30 AM your time.")).toBeVisible();

    await page.clock.setFixedTime(new Date("2027-01-15T18:00:00Z"));
    await page.reload();
    await expect(page.getByText("Closed now, opens at 9 AM")).toBeVisible();
    await context.close();
  });
});
