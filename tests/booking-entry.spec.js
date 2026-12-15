import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";

const origin = "https://hypnomarck.se";
const consentVersion = "2026-12-03";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(version => {
    if (!localStorage.getItem("cookieConsent")) {
      localStorage.setItem("cookieConsent", JSON.stringify({ version, choice: "denied", updatedAt: Date.now() }));
    }
  }, consentVersion);
  // Serve only the local build as production. API, analytics and media traffic
  // never reaches a live service, even when exercising the production code path.
  await page.route("**/*", async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin !== origin) return route.abort();
    if (request.method() !== "GET") return route.fulfill({ status: 503, json: { error: "Live requests disabled in tests" } });
    const root = resolve("dist");
    const path = url.pathname === "/" ? "index.html" : url.pathname.slice(1) + (extname(url.pathname) ? "" : ".html");
    const file = resolve(root, path);
    if (!file.startsWith(root + sep)) return route.abort();
    const contentType = { ".html": "text/html", ".js": "application/javascript", ".css": "text/css", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2" }[extname(file)] || "application/octet-stream";
    try { return await route.fulfill({ body: await readFile(file), contentType }); }
    catch { return route.fulfill({ status: 404, body: "Not found" }); }
  });
});

const heading = page => page.getByRole("heading", { name: "Boka gratis konsultation", exact: true });
const close = page => page.getByRole("button", { name: "Stäng bokningsformuläret", exact: true }).click();

test("permanent QR URL opens one existing form on direct entry and refresh", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const response = await page.goto(`${origin}/boka`);
  expect(response.status()).toBe(200);
  await expect(heading(page)).toBeVisible();
  await expect(page.locator("form")).toHaveCount(1);
  await expect(page.getByRole("textbox")).toHaveCount(3);
  await expect(page.getByLabel("Namn *", { exact: true })).toBeFocused();
  await expect(page).toHaveURL(`${origin}/boka`);
  await close(page);
  await expect(heading(page)).toHaveCount(0);
  await expect(page).toHaveURL(`${origin}/boka`);
  expect((await page.reload()).status()).toBe(200);
  await expect(heading(page)).toBeVisible();
  await expect(page.locator("form")).toHaveCount(1);
});

test("QR query parameters survive without a redirect, and the form reopens on return", async ({ page }) => {
  const url = `${origin}/boka?utm_source=qr&utm_campaign=tryckt`;
  await page.goto(url);
  await expect(heading(page)).toBeVisible();
  await expect(page).toHaveURL(url);
  await close(page);
  await page.getByRole("link", { name: "Mer om Johannes", exact: true }).click();
  await expect(page).toHaveURL(`${origin}/om-mig`);
  await page.goBack();
  await expect(page).toHaveURL(url);
  await expect(heading(page)).toBeVisible();
  await expect(page.locator("form")).toHaveCount(1);
});

test("normal booking links remain closed initially and use the same form", async ({ page }) => {
  for (const path of ["/", "/hypnoterapi-online"]) {
    await page.goto(`${origin}${path}`);
    await expect(heading(page)).toHaveCount(0);
    const link = page.getByRole("main").getByRole("link", { name: "Boka gratis konsultation", exact: true }).first();
    await link.click();
    await expect(heading(page)).toBeVisible();
    await expect(page.locator("form")).toHaveCount(1);
    await expect(page).toHaveURL(`${origin}/boka`);
    await page.getByLabel("Namn *", { exact: true }).fill("Tillfällig testtext");
    await close(page);
    await expect(heading(page)).toHaveCount(0);
    await page.getByRole("link", { name: "Boka gratis konsultation", exact: true }).click();
    await expect(heading(page)).toBeVisible();
    await expect(page.getByLabel("Namn *", { exact: true })).toHaveValue("");
  }
});

test("QR entry preserves validation, API retries and consent-aware booking events", async ({ page }) => {
  await page.addInitScript(version => localStorage.setItem("cookieConsent", JSON.stringify({ version, choice: "granted", updatedAt: Date.now() })), consentVersion);
  const payloads = [];
  await page.route("**/api/send-booking", route => {
    payloads.push(route.request().postDataJSON());
    return route.fulfill({ status: payloads.length === 1 ? 500 : 200, json: payloads.length === 1 ? { error: "Test failure" } : { ok: true, receiptSent: true } });
  });
  await page.goto(`${origin}/boka`);
  await expect(heading(page)).toBeVisible();
  const submit = page.getByRole("button", { name: "Skicka bokningsförfrågan", exact: true });
  await submit.click();
  expect(payloads).toEqual([]);
  await page.getByLabel("Namn *", { exact: true }).fill("Testperson");
  await page.getByLabel("E-post *", { exact: true }).fill("test@example.com");
  await page.getByLabel("Föredragna tider (frivilligt)", { exact: true }).fill("Vardagar efter 14");
  await submit.click();
  await expect(page.getByRole("alert")).toHaveText("Test failure");
  await submit.click();
  await expect(page.getByRole("status")).toContainText("Tack för din förfrågan!");
  await expect(page.getByRole("status")).toContainText("Ingen tid är bokad ännu.");
  expect(payloads).toHaveLength(2);
  expect(payloads[1]).toEqual(payloads[0]);
  expect(payloads[1]).toEqual({ name: "Testperson", email: "test@example.com", preferredTimes: "Vardagar efter 14", operationId: expect.stringMatching(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i) });
  const events = await page.evaluate(() => window.dataLayer.map(args => Array.from(args)).filter(args => args[0] === "event"));
  expect(events).toEqual([["event", "booking_start", { form_id: "consultation" }], ["event", "generate_lead", { form_id: "consultation" }]]);
});
