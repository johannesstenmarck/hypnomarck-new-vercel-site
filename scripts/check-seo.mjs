import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PAGE_SEO } from "../src/seo/pageMeta.js";
import { articles } from "../src/content/articles.js";

const SITE_URL = "https://hypnomarck.se";

function checkStructuredData(html, path) {
  const documents = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .map(match => JSON.parse(match[1]));
  const nodes = documents.flatMap(data => data["@graph"] || [data]);
  const person = nodes.find(node => node["@type"] === "Person");

  if (path === "/" || path === "/om-mig") {
    assert.ok(person, `${path}: Person must be present in static HTML`);
    assert.equal(person.name, "Johannes Stenmarck", `${path}: correct person`);
    assert.equal(person.url, `${SITE_URL}/om-mig`, `${path}: author profile URL`);
    assert.equal(person["@id"], `${SITE_URL}/#person`, `${path}: stable person identity`);
    assert.ok(nodes.some(node => node["@type"] === "Organization" && node.name === "Hypnomarck"), `${path}: publisher identity`);
  }
  if (path === "/om-mig") {
    const profile = nodes.find(node => node["@type"] === "ProfilePage");
    assert.equal(profile?.mainEntity?.["@id"], person["@id"], `${path}: profile identifies the same person`);
  }
  if (path === "/artiklar") {
    const collection = nodes.find(node => node["@type"] === "CollectionPage");
    assert.ok(collection, `${path}: article collection must be present in static HTML`);
    assert.deepEqual(collection.mainEntity.itemListElement.map(item => item.url), articles.map(article => SITE_URL + article.path), `${path}: only published articles listed`);
  }
  const article = articles.find(item => item.path === path);
  if (article) {
    const matching = nodes.filter(node => node["@type"] === "Article");
    assert.equal(matching.length, 1, `${path}: exactly one Article in static HTML`);
    const data = matching[0];
    assert.equal(data.headline, article.title, `${path}: headline matches visible article`);
    assert.equal(data.mainEntityOfPage, SITE_URL + path, `${path}: canonical article URL`);
    assert.equal(data.author?.["@type"], "Person", `${path}: person author`);
    assert.equal(data.author?.name, "Johannes Stenmarck", `${path}: author matches byline`);
    assert.equal(data.author?.url, `${SITE_URL}/om-mig`, `${path}: author profile link`);
    assert.equal(data.publisher?.name, "Hypnomarck", `${path}: correct publisher`);
    assert.equal(data.datePublished, article.datePublished, `${path}: original publication date`);
    assert.equal(data.dateModified, article.dateModified, `${path}: actual modification date`);
    assert.ok(html.includes(article.title), `${path}: article headline is visible`);
    assert.ok(nodes.some(node => node["@type"] === "BreadcrumbList"), `${path}: breadcrumb data`);
  }
}

const mainContents = new Map();
for (const { path, title } of Object.values(PAGE_SEO)) {
  const html = await readFile(`dist/${path === "/" ? "index" : path.slice(1)}.html`, "utf8");
  assert.equal((html.match(/<title[ >]/g) || []).length, 1, `${path}: one title`);
  assert.ok(html.includes(title), `${path}: route-specific title`);
  assert.equal((html.match(/name="description"/g) || []).length, 1, `${path}: one description`);
  assert.ok(html.includes(`href="https://hypnomarck.se${path}"`), `${path}: canonical`);
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1, `${path}: readable content without JS`);
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
  assert.ok(main, `${path}: main content exists`);
  const text = main.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  assert.ok(!mainContents.has(text), `${path}: duplicate content also published at ${mainContents.get(text)}`);
  mainContents.set(text, path);
  assert.ok(html.includes("Johannes Stenmarck"), `${path}: identity`);
  assert.ok(!/<iframe[^>]+src="https:\/\/(www\.)?youtube\.com\//.test(html), `${path}: YouTube uses privacy-enhanced mode`);
  assert.ok(!html.includes('ssrc="'), `${path}: valid iframe source`);
  assert.ok(!/<script[^>]+src="https:\/\/(www\.googletagmanager|embedsocial)/.test(html), `${path}: no tracking loaders in static HTML`);
  assert.ok(!/<iframe[^>]+embedsocial/.test(html), `${path}: no social iframe before consent`);
  checkStructuredData(html, path);
}
const config = JSON.parse(await readFile("vercel.json", "utf8"));
assert.ok(!config.rewrites, "Unknown routes must return a real 404, not the home page");
const sitemap = await readFile("dist/sitemap.xml", "utf8");
for (const { path } of Object.values(PAGE_SEO)) {
  assert.ok(sitemap.includes(`<loc>https://hypnomarck.se${path}</loc>`), `${path}: sitemap discovery`);
}
console.log(`SEO checks passed: ${Object.keys(PAGE_SEO).length} static pages, metadata, JSON-LD, consent gates and routing.`);
