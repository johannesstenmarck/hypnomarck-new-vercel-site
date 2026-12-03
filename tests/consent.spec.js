import { test, expect } from "@playwright/test";

// Serve the local build as production in an isolated browser. All external
// requests are intercepted: no real Google, YouTube or social-media traffic.
const origin = "https://www.hypnomarck.se";
const preview = process.env.CONSENT_PREVIEW_URL || "http://127.0.0.1:4173";
const version = "2026-12-03";
const maxAge = 180 * 24 * 60 * 60 * 1000;
const savedChoice = (choice, updatedAt = Date.now(), policyVersion = version) =>
  JSON.stringify({ version: policyVersion, choice, updatedAt });
const gaNames = (cookies) => cookies.filter(({ name }) => name === "_ga" || name.startsWith("_ga_"));
const banner = (page) => page.getByRole("region", { name: "Cookieval för statistik" });

test.afterEach(async ({ context }) => {
  await context.unrouteAll({ behavior: "ignoreErrors" });
});

async function revokeAndReload(page) {
  await Promise.all([
    page.waitForEvent("framenavigated", { predicate: (frame) => frame === page.mainFrame() }),
    page.getByRole("button", { name: "Neka", exact: true }).click(),
  ]);
  await page.waitForLoadState("domcontentloaded");
}

async function setup(context, { choice, delayGoogle = false, brokenStorage = false, brokenLocalWrites = false, readOnlyStorage = false } = {}) {
  const requests = { google: 0, youtube: 0, social: 0 };
  await context.addInitScript(({ choice, brokenStorage, brokenLocalWrites, readOnlyStorage }) => {
    if (!sessionStorage.getItem("test-initialized")) {
      if (choice && localStorage.getItem("cookieConsent") === null) localStorage.setItem("cookieConsent", choice);
      sessionStorage.setItem("test-initialized", "yes");
    }
    if (brokenStorage) {
      Storage.prototype.getItem = () => { throw new Error("Storage blocked"); };
      Storage.prototype.setItem = () => { throw new Error("Storage blocked"); };
      Storage.prototype.removeItem = () => { throw new Error("Storage blocked"); };
    } else if (readOnlyStorage) {
      Storage.prototype.setItem = () => { throw new Error("Storage read-only"); };
      Storage.prototype.removeItem = () => { throw new Error("Storage read-only"); };
    } else if (brokenLocalWrites) {
      const originalSetItem = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        if (this === localStorage) throw new Error("Local writes blocked");
        return originalSetItem.call(this, key, value);
      };
    }
  }, { choice, brokenStorage, brokenLocalWrites, readOnlyStorage });
  await context.route("**/*", async (route) => {
    if (["image", "font", "media"].includes(route.request().resourceType())) return route.abort();
    const url = new URL(route.request().url());
    if (url.origin === origin) {
      const response = await route.fetch({ url: `${preview}${url.pathname}${url.search}` });
      return route.fulfill({ response });
    }
    if (url.hostname === "www.googletagmanager.com") {
      requests.google += 1;
      if (delayGoogle) return;
      return route.fulfill({ contentType: "application/javascript", body: `
        if (!window['ga-disable-G-L1S93XFX4K']) {
          document.cookie = '_ga=test; Path=/; Domain=.hypnomarck.se; Secure';
          document.cookie = '_ga_L1S93XFX4K=test; Path=/; Domain=.hypnomarck.se; Secure';
        }
      ` });
    }
    if (url.hostname.endsWith("youtube-nocookie.com")) {
      requests.youtube += 1;
      return route.fulfill({ contentType: "text/html", body: "<!doctype html><title>Local video mock</title>" });
    }
    if (url.hostname.includes("embedsocial.com")) requests.social += 1;
    return route.abort();
  });
  return requests;
}

async function expectDenied(page, context) {
  await expect(page.locator(".embedsocial-hashtag")).toHaveCount(0);
  await expect.poll(async () => gaNames(await context.cookies())).toEqual([]);
  expect(await page.evaluate(() => {
    const calls = window.dataLayer.map((args) => Array.from(args));
    return calls.filter(([command]) => command === "consent").at(-1)[2];
  })).toEqual({
    analytics_storage: "denied", ad_storage: "denied",
    ad_user_data: "denied", ad_personalization: "denied",
  });
}

test("fresh visit and denial: no external loaders, policy link and equal choices", async ({ page, context }) => {
  const requests = await setup(context);
  await page.goto(origin);
  await expect(banner(page)).toBeVisible();
  await expect(banner(page).getByRole("link", { name: "Läs om cookies och statistik" })).toHaveAttribute("href", "/integritet#cookies");
  const accept = page.getByRole("button", { name: "Godkänn statistik", exact: true });
  const deny = page.getByRole("button", { name: "Neka", exact: true });
  expect(await accept.getAttribute("class")).toBe(await deny.getAttribute("class"));
  await expectDenied(page, context);
  await expect(page.locator("iframe[src*='youtube-nocookie.com']")).toHaveCount(0);
  await deny.click();
  await page.reload();
  await expectDenied(page, context);
  await expect(banner(page)).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Cookieval", exact: true })).toBeVisible();
  expect(requests).toEqual({ google: 0, youtube: 0, social: 0 });
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("cookieConsent")))).toMatchObject({ version, choice: "denied" });
});

test("accept limits GA; Cookieval only opens settings; withdrawal cleans cookie scopes", async ({ page, context }) => {
  const requests = await setup(context);
  await page.goto(origin);
  await page.getByRole("button", { name: "Godkänn statistik", exact: true }).click();
  await expect.poll(async () => gaNames(await context.cookies()).length).toBe(2);
  expect(await page.evaluate(() => window.dataLayer.map(args => Array.from(args)).find(([command]) => command === "config"))).toEqual([
    "config", "G-L1S93XFX4K", {
      cookie_expires: 15552000, cookie_update: false,
      allow_google_signals: false, allow_ad_personalization_signals: false,
    },
  ]);
  expect(await page.evaluate(() => window.dataLayer.map(args => Array.from(args))
    .filter(([command]) => command === "consent").at(-1)[2])).toEqual({
    analytics_storage: "granted", ad_storage: "denied",
    ad_user_data: "denied", ad_personalization: "denied",
  });
  await context.addCookies([
    { name: "_ga", value: "host", url: origin },
    { name: "_ga_host", value: "host", url: origin },
    { name: "_ga_path", value: "path", domain: ".hypnomarck.se", path: "/om-hypnos" },
    { name: "essential", value: "keep", url: origin },
  ]);
  await page.goto(`${origin}/om-hypnos`);
  const before = await page.evaluate(() => localStorage.getItem("cookieConsent"));
  await page.getByRole("button", { name: "Cookieval", exact: true }).click();
  await expect(banner(page)).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("cookieConsent"))).toBe(before);
  await revokeAndReload(page);
  await expectDenied(page, context);
  expect((await context.cookies()).some(({ name }) => name === "essential")).toBe(true);
  const googleBefore = requests.google;
  await page.goto(origin);
  await expectDenied(page, context);
  expect(requests.google).toBe(googleBefore);
  await page.getByRole("button", { name: "Cookieval", exact: true }).click();
  await page.getByRole("button", { name: "Godkänn statistik", exact: true }).click();
  await expect.poll(async () => gaNames(await context.cookies()).length).toBe(2);
  expect(requests.youtube).toBe(0);
  expect(requests.social).toBe(0);
});

test("an unversioned grant asks again and cleans old cookies", async ({ page, context }) => {
  const requests = await setup(context, { choice: "granted" });
  await context.addCookies([{ name: "_ga", value: "legacy", domain: ".hypnomarck.se", path: "/" }]);
  await page.goto(origin);
  await expect(banner(page)).toBeVisible();
  await expectDenied(page, context);
  expect(requests.google).toBe(0);
});

test("a legacy denial stays denied and migrates to the current version", async ({ page, context }) => {
  const requests = await setup(context, { choice: "denied" });
  await page.goto(origin);
  await expectDenied(page, context);
  await expect(banner(page)).toHaveCount(0);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("cookieConsent")))).toMatchObject({ version, choice: "denied" });
  expect(requests.google).toBe(0);
});

for (const [label, value] of [
  ["expired", savedChoice("granted", Date.now() - maxAge - 1000)],
  ["old policy version", savedChoice("granted", Date.now(), "2026-11-01")],
  ["future timestamp", savedChoice("granted", Date.now() + maxAge)],
  ["malformed", '{"choice":"granted"}'],
]) {
  test(`${label} record fails closed and asks for a fresh choice`, async ({ page, context }) => {
    const requests = await setup(context, { choice: value });
    await page.goto(origin);
    await expect(banner(page)).toBeVisible();
    await expectDenied(page, context);
    expect(requests.google).toBe(0);
  });
}

test("a valid saved grant is reused without extending its date", async ({ page, context }) => {
  const choice = savedChoice("granted", Date.now() - 86400000);
  const requests = await setup(context, { choice });
  await page.goto(origin);
  await expect.poll(async () => gaNames(await context.cookies()).length).toBe(2);
  await expect(banner(page)).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem("cookieConsent"))).toBe(choice);
  expect(requests.google).toBe(1);
});

test("a grant expires while the page is open and requires a new choice", async ({ page, context }) => {
  const now = new Date();
  await page.clock.install({ time: now });
  await setup(context, { choice: savedChoice("granted", now.getTime() - maxAge + 5000) });
  await page.goto(origin);
  await expect.poll(async () => gaNames(await context.cookies()).length).toBe(2);
  await Promise.all([
    page.waitForEvent("framenavigated", { predicate: (frame) => frame === page.mainFrame() }),
    page.clock.fastForward(6000),
  ]);
  await page.waitForLoadState("domcontentloaded");
  await expectDenied(page, context);
  await expect(banner(page)).toBeVisible();
});

test("a stored grant cannot revive when both stores are read-only", async ({ page, context }) => {
  const requests = await setup(context, { choice: savedChoice("granted"), readOnlyStorage: true });
  await page.goto(origin);
  await expectDenied(page, context);
  await expect(banner(page)).toBeVisible();
  await page.getByRole("button", { name: "Neka", exact: true }).click();
  await page.reload();
  await expectDenied(page, context);
  expect(requests.google).toBe(0);
});

test("withdraw while Google is still downloading", async ({ page, context }) => {
  const requests = await setup(context, { delayGoogle: true });
  await page.goto(origin);
  await page.getByRole("button", { name: "Godkänn statistik", exact: true }).click();
  await expect.poll(() => requests.google).toBe(1);
  await page.getByRole("button", { name: "Cookieval", exact: true }).click();
  await revokeAndReload(page);
  await expectDenied(page, context);
  expect(requests).toEqual({ google: 1, youtube: 0, social: 0 });
});

test("blocked storage fails closed and Cookieval remains usable", async ({ page, context }) => {
  const requests = await setup(context, { brokenStorage: true });
  await page.goto(origin);
  await expectDenied(page, context);
  await page.getByRole("button", { name: "Neka", exact: true }).click();
  await expect(banner(page)).toHaveCount(0);
  await page.getByRole("button", { name: "Cookieval", exact: true }).click();
  await expect(banner(page)).toBeVisible();
  expect(requests).toEqual({ google: 0, youtube: 0, social: 0 });
});

test("denial in another tab replaces a stale session fallback grant", async ({ page, context }) => {
  await setup(context, { choice: savedChoice("granted", Date.now() - 1000) });
  await page.goto(origin);
  await page.evaluate(() => sessionStorage.setItem("cookieConsent", localStorage.getItem("cookieConsent")));
  const other = await context.newPage();
  await other.goto(origin);
  await other.getByRole("button", { name: "Cookieval", exact: true }).click();
  await revokeAndReload(other);
  await expectDenied(page, context);
  await expectDenied(other, context);
  await page.reload();
  await expectDenied(page, context);
});

test("cross-tab withdrawal also works when localStorage writes fail", async ({ page, context }) => {
  await setup(context, { choice: savedChoice("granted", Date.now() - 1000), brokenLocalWrites: true });
  await page.goto(origin);
  const other = await context.newPage();
  await other.goto(origin);
  await other.getByRole("button", { name: "Cookieval", exact: true }).click();
  await revokeAndReload(other);
  await expectDenied(page, context);
  await expectDenied(other, context);
  await page.reload();
  await expectDenied(page, context);
});

test("YouTube is a separate play action even after statistics are denied", async ({ page, context }) => {
  const requests = await setup(context, { choice: savedChoice("denied") });
  await page.goto(`${origin}/sa-gar-en-session-till#introduktion`);
  await expect(page.locator("iframe[src*='youtube-nocookie.com']")).toHaveCount(0);
  expect(requests).toEqual({ google: 0, youtube: 0, social: 0 });
  await page.getByRole("button", { name: /Lyssna på introduktionen/ }).click();
  await expect(page.locator("iframe[src*='youtube-nocookie.com']")).toHaveCount(1);
  await expect.poll(() => requests.youtube).toBe(1);
  expect(requests.google).toBe(0);
  expect(requests.social).toBe(0);
});
