import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";

const origin = "https://hypnomarck.se";
const consentVersion = "2026-12-03";

async function setup(page, choice) {
  await page.addInitScript(({ choice, version }) => {
    localStorage.setItem("cookieConsent", JSON.stringify({ version, choice, updatedAt: Date.now() }));
  }, { choice, version: consentVersion });
  // All responses, including the production host, come from local files or API
  // mocks. No real mail, analytics, YouTube or other external request is sent.
  await page.route("**/*", async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin !== origin) return route.abort();
    if (request.method() !== "GET") return route.fulfill({ status: 503, json: { error: "Live requests disabled in tests" } });
    const root = resolve("dist");
    const file = resolve(root, url.pathname === "/" ? "index.html" : url.pathname.slice(1) + (extname(url.pathname) ? "" : ".html"));
    if (!file.startsWith(root + sep)) return route.abort();
    const contentType = { ".html": "text/html", ".js": "application/javascript", ".css": "text/css", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2" }[extname(file)] || "application/octet-stream";
    try { return await route.fulfill({ body: await readFile(file), contentType }); }
    catch { return route.fulfill({ status: 404, body: "Not found" }); }
  });
  await page.goto(`${origin}/hypnoterapi-online`);
  await page.getByRole("main").getByRole("link", { name: "Boka gratis konsultation", exact: true }).first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByLabel("Namn *", { exact: true }).fill("Testperson");
  await page.getByLabel("E-post *", { exact: true }).fill("test@example.com");
  await page.getByLabel("Föredragna tider (frivilligt)", { exact: true }).fill("Tisdag eftermiddag");
}

const events = page => page.evaluate(() => window.dataLayer.map(args => Array.from(args)).filter(args => args[0] === "event"));

test("only successful booking requests become leads, without form data", async ({ page }) => {
  await setup(page, "granted");
  const payloads = [];
  await page.route("**/api/send-booking", route => {
    payloads.push(route.request().postDataJSON());
    return route.fulfill({ status: payloads.length === 1 ? 500 : 200, json: payloads.length === 1 ? { error: "Test failure" } : { ok: true, receiptSent: true } });
  });
  await page.getByRole("button", { name: "Skicka bokningsförfrågan", exact: true }).click();
  await expect(page.getByRole("alert")).toHaveText("Test failure");
  expect(await events(page)).toEqual([["event", "booking_start", { form_id: "consultation" }]]);
  await page.getByRole("button", { name: "Skicka bokningsförfrågan", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Tack för din förfrågan!");
  expect(payloads).toHaveLength(2);
  expect(payloads[1]).toEqual({ name: "Testperson", email: "test@example.com", preferredTimes: "Tisdag eftermiddag", operationId: expect.stringMatching(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i) });
  const recorded = await events(page);
  expect(recorded).toEqual([
    ["event", "booking_start", { form_id: "consultation" }],
    ["event", "generate_lead", { form_id: "consultation" }],
  ]);
  for (const privateValue of Object.values(payloads[1])) expect(JSON.stringify(recorded)).not.toContain(privateValue);
});

test("denied visitors can send requests without analytics events", async ({ page }) => {
  await setup(page, "denied");
  let requests = 0;
  await page.route("**/api/send-booking", route => {
    requests += 1;
    return route.fulfill({ json: { ok: true, receiptSent: true } });
  });
  await page.getByRole("button", { name: "Skicka bokningsförfrågan", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Tack för din förfrågan!");
  expect(requests).toBe(1);
  expect(await events(page)).toEqual([]);
  // Later consent must not replay actions performed while denied.
  await page.evaluate(() => window.siteConsent.setChoice("granted"));
  expect(await events(page)).toEqual([]);
});
