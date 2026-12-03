import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
import { PAGE_SEO } from "../src/seo/pageMeta.js";

const origin = "https://hypnomarck.se";
const consentVersion = "2026-12-03";

async function serveBuild(surface) {
  await surface.route("**/*", async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin !== origin || request.method() !== "GET") return route.abort();
    const root = resolve("dist");
    const file = resolve(root, url.pathname === "/" ? "index.html" : url.pathname.slice(1) + (extname(url.pathname) ? "" : ".html"));
    if (!file.startsWith(root + sep)) return route.abort();
    const contentType = { ".html": "text/html", ".js": "application/javascript", ".css": "text/css", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2" }[extname(file)] || "application/octet-stream";
    try { return await route.fulfill({ body: await readFile(file), contentType }); }
    catch { return route.fulfill({ status: 404, body: "Not found" }); }
  });
}

test("all public pages expose unique content and metadata without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  await serveBuild(context);
  const page = await context.newPage();
  const titles = new Set();
  const contents = new Set();
  try {
    for (const { path, title, description } of Object.values(PAGE_SEO)) {
      const response = await page.goto(`${origin}${path}`);
      expect(response.status()).toBe(200);
      await expect(page).toHaveTitle(title);
      await expect(page.locator('meta[name="description"]')).toHaveCount(1);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", description);
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${origin}${path}`);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.getByRole("main")).toBeVisible();
      await expect(page.getByRole("main")).not.toHaveText("");
      await expect(page.locator(".embedsocial-hashtag, iframe")).toHaveCount(0);
      expect(titles.has(title), `Duplicate page title at ${path}`).toBe(false);
      titles.add(title);
      const content = await page.getByRole("main").innerText();
      expect(contents.has(content), `Duplicate page content at ${path}`).toBe(false);
      contents.add(content);
      if (path === "/om-mig") {
        await expect(page.getByText("Jag är certifierad inom Trancemorf Hypnoterapi, utbildad av Dan och Sara Ahtola på Ahtola Vision.", { exact: true })).toBeVisible();
      }
    }
  } finally {
    await context.close();
  }
});

test("React navigation replaces static metadata without duplicates", async ({ page }) => {
  await page.addInitScript(version => localStorage.setItem("cookieConsent", JSON.stringify({ version, choice: "denied", updatedAt: Date.now() })), consentVersion);
  await serveBuild(page);
  await page.goto(`${origin}/`);
  await page.getByRole("link", { name: "Mer om Johannes", exact: true }).click();
  await expect(page).toHaveURL(`${origin}/om-mig`);
  await expect(page).toHaveTitle(PAGE_SEO.omMig.title);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${origin}/om-mig`);
  await expect(page.locator('meta[name="description"]')).toHaveCount(1);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", PAGE_SEO.omMig.description);
  await page.getByRole("main").getByRole("link", { name: "Boka gratis konsultation", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Namn *", exact: true })).toBeFocused();
  await expect(page.getByRole("dialog").getByRole("textbox")).toHaveCount(3);
  await expect(page).toHaveTitle(PAGE_SEO.home.title);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${origin}/`);
});
