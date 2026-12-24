import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import test from 'node:test';
import { PAGE_SEO } from '../src/seo/pageMeta.js';

const canonicalPaths = new Set(Object.values(PAGE_SEO).map(page => page.path));
const builtFile = path => new URL(`../dist/${path === '/' ? 'index' : path.slice(1)}.html`, import.meta.url);
const config = await readFile(new URL('../netlify.toml', import.meta.url), 'utf8');
const sitemap = await readFile(new URL('../dist/sitemap.xml', import.meta.url), 'utf8');
const redirects = [...config.matchAll(/\[\[redirects\]\]([\s\S]*?)(?=\n\[|$)/g)].map(([, block]) => ({
  from: block.match(/from\s*=\s*"([^"]+)"/)?.[1],
  to: block.match(/to\s*=\s*"([^"]+)"/)?.[1],
  status: Number(block.match(/status\s*=\s*(\d+)/)?.[1]),
}));

test('previous addresses permanently redirect to indexable pages without redirect chains', async () => {
  assert.deepEqual(redirects.find(rule => rule.from === '/sa-gar-det-till'), {
    from: '/sa-gar-det-till', to: '/hypnoterapi-online', status: 301,
  });
  assert.deepEqual(redirects.find(rule => rule.from === '/artiklar/prestationsangest-pa-'), {
    from: '/artiklar/prestationsangest-pa-', to: '/artiklar/prestationsangest-pa-jobbet', status: 301,
  });
  for (const {from, to, status} of redirects) {
    assert.ok([301, 308].includes(status), `${from}: permanent content redirect`);
    assert.ok(canonicalPaths.has(to), `${from}: destination is a published canonical page`);
    assert.ok(!canonicalPaths.has(from), `${from}: redirect is excluded from canonical routes`);
    assert.ok(!sitemap.includes(`https://hypnomarck.se${from}</loc>`), `${from}: excluded from sitemap`);
    await access(builtFile(to));
    await assert.rejects(access(builtFile(from)), {code:'ENOENT'});
  }
  await assert.rejects(access(builtFile('/sa-gar-det-till')), {code:'ENOENT'});
});

test('published internal page links point directly to existing pages', async () => {
  for (const path of canonicalPaths) {
    const html = await readFile(builtFile(path), 'utf8');
    for (const [, href] of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
      const url = new URL(href.replaceAll('&amp;', '&'), `https://hypnomarck.se${path}`);
      if (url.origin !== 'https://hypnomarck.se' || /\.[a-z0-9]+$/i.test(url.pathname)) continue;
      assert.ok(canonicalPaths.has(url.pathname) || url.pathname === '/boka', `${path}: broken or indirect link ${href}`);
    }
  }
});

test('every canonical page is reachable through ordinary internal links from home', async () => {
  const pending = ['/'];
  const visited = new Set();
  while (pending.length) {
    const path = pending.shift();
    if (visited.has(path)) continue;
    visited.add(path);
    const html = await readFile(builtFile(path), 'utf8');
    for (const [, href] of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
      const url = new URL(href.replaceAll('&amp;', '&'), `https://hypnomarck.se${path}`);
      if (url.origin === 'https://hypnomarck.se' && canonicalPaths.has(url.pathname) && !visited.has(url.pathname)) pending.push(url.pathname);
    }
  }
  assert.deepEqual([...canonicalPaths].filter(path => !visited.has(path)), [], 'No canonical page should depend on sitemap discovery alone');
});

test('withdrawn articles stay withdrawn without a dangling redirect or a home-page fallback', async () => {
  for (const slug of ['kanner-mig-lag-utan-anledning', 'kanner-mig-nere', 'jag-vet-inte-vad-jag-vill-med-mitt-liv']) {
    const path = `/artiklar/${slug}`;
    assert.ok(!redirects.some(rule => rule.from === path || rule.to === path), path);
    assert.ok(!sitemap.includes(`https://hypnomarck.se${path}</loc>`), path);
    await assert.rejects(access(builtFile(path)), {code:'ENOENT'});
  }
  assert.ok(!redirects.some(rule => rule.status === 200), 'Unknown pages must not be rewritten to home');
});

test('printed QR booking entry still serves the existing home document and canonical', async () => {
  const booking = await readFile(builtFile('/boka'), 'utf8');
  assert.equal(booking, await readFile(builtFile('/'), 'utf8'));
  assert.match(booking, /rel="canonical"[^>]*href="https:\/\/hypnomarck\.se\/"/);
  assert.ok(!sitemap.includes('https://hypnomarck.se/boka</loc>'));
});
