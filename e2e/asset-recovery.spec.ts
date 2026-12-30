import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

// Just after a deploy, some new files answer 404 for a short while.

test("paintings that fail to load are fetched again", async ({ page }) => {
  const seen = new Map<string, number>();
  const file = readFileSync("public/exhibitions/shri-krishna.webp");
  await page.route(/\/exhibitions\/(radha-krishna|shiv-ganesh|ganesha-mrudanga|shri-krishna)\.webp/, (route) => {
    const url = route.request().url().split("?")[0];
    const count = (seen.get(url) ?? 0) + 1;
    seen.set(url, count);
    return count <= 2
      ? route.fulfill({ status: 404, contentType: "text/plain", headers: { "cache-control": "max-age=14400" }, body: "" })
      : route.fulfill({ status: 200, contentType: "image/webp", body: file });
  });
  await page.addInitScript(() => Object.assign(window, { __artaceTestRecovery: true }));
  await page.goto("/exhibition");
  const paintings = page.getByTestId("gallery-walk").locator("button[aria-pressed] img");
  await expect(paintings).toHaveCount(4);
  await expect
    .poll(() => paintings.evaluateAll((images) => images.filter((image) => (image as HTMLImageElement).naturalWidth > 0).length), { timeout: 20_000 })
    .toBe(4);
});

test("a page that misses a code file reloads itself and works", async ({ page }) => {
  let failures = 0;
  await page.route(/\/_next\/static\/chunks\/app\/exhibition\/page-.*\.js/, (route) => {
    failures += 1;
    return failures === 1 ? route.fulfill({ status: 404, contentType: "text/html", body: "" }) : route.continue();
  });
  await page.goto("/exhibition");
  const plan = page.locator("#plan");
  await expect(async () => {
    // Move away first: repeating a value set before the page was ready does nothing.
    await plan.getByRole("slider").fill("20");
    await plan.getByRole("slider").fill("30");
    await expect(plan.getByText("Room for about 6 paintings")).toBeVisible({ timeout: 1000 });
  }).toPass({ timeout: 25_000 });
  expect(failures).toBeGreaterThan(1);
});

test("a crash straight after an automatic reload shows a helpful message", async ({ page }) => {
  await page.goto("/contact-us");
  await page.waitForLoadState("networkidle").catch(() => {});
  await page.route(/\/_next\/static\/chunks\/app\/exhibition\/page-.*\.js/, (route) => route.fulfill({ status: 404, contentType: "text/html", body: "" }));
  await page.evaluate(() => {
    sessionStorage.setItem("artace-asset-reload", String(Date.now()));
    (window as unknown as { next: { router: { push: (url: string) => void } } }).next.router.push("/exhibition");
  });
  await expect(page.getByRole("heading", { name: "This page didn't load properly" })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
  await expect(page.getByText("Application error")).toHaveCount(0);
  await page.screenshot({ path: test.info().outputPath("message.png") });
});
