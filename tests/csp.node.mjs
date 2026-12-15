import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { PAGE_SEO } from '../src/seo/pageMeta.js';

const config = await readFile(new URL('../netlify.toml', import.meta.url), 'utf8');
const policy = config.match(/Content-Security-Policy = "([^"]+)"/)?.[1];
const directives = new Map(policy.split(';').map(part => part.trim().split(/\s+/)).map(([key, ...values]) => [key, values]));

test('production policy blocks executable inline code while allowing the application and consent-gated Google loader', () => {
  assert.deepEqual(directives.get('script-src'), ["'self'", 'https://www.googletagmanager.com']);
  assert.deepEqual(directives.get('script-src-attr'), ["'none'"]);
  assert.ok(!policy.includes('unsafe-inline') && !policy.includes('unsafe-eval'));
  for (const [directive, expected] of [['frame-ancestors', "'none'"], ['base-uri', "'self'"], ['object-src', "'none'"], ['form-action', "'self'"]]) {
    assert.deepEqual(directives.get(directive), [expected]);
  }
});

test('every built page works without executable inline scripts or inline event attributes', async () => {
  for (const {path} of [...Object.values(PAGE_SEO), {path:'/boka'}]) {
    const html = await readFile(new URL(`../dist/${path === '/' ? 'index' : path.slice(1)}.html`, import.meta.url), 'utf8');
    assert.doesNotMatch(html, /\son[a-z]+\s*=/i, path);
    for (const [tag] of html.matchAll(/<script\b[^>]*>[\s\S]*?<\/script>/gi)) {
      if (tag.includes('type="application/ld+json"')) continue;
      assert.match(tag, /src="\/(?:assets\/|consent\.js|theme\.js)/, path);
      assert.match(tag, />\s*<\/script>$/, path);
    }
  }
});

test('only approved articles are generated, linked and listed in the sitemap', async () => {
  const route = '/artiklar/prestationsangest-pa-jobbet';
  const html = await readFile(new URL(`../dist${route}.html`, import.meta.url), 'utf8');
  const index = await readFile(new URL('../dist/artiklar.html', import.meta.url), 'utf8');
  const sitemap = await readFile(new URL('../dist/sitemap.xml', import.meta.url), 'utf8');
  assert.ok(html.includes(`href="https://hypnomarck.se${route}"`));
  assert.match(html, /property="article:published_time" content="2026-12-06"/);
  assert.match(html, /6 december 2026/);
  assert.match(html, /Vidare kan du läsa mer om/);
  assert.doesNotMatch(html, /Arbetet ersätter inte bedömning eller behandling av ett ångesttillstånd/);
  assert.match(html, /href="\/artiklar\/varfor-blir-jag-sa-arg"/);
  assert.equal((index.match(/class="article-card"/g) || []).length, 4);
  assert.ok(sitemap.includes(`https://hypnomarck.se${route}`));
  const angerRoute = '/artiklar/varfor-blir-jag-sa-arg';
  const anger = await readFile(new URL(`../dist${angerRoute}.html`, import.meta.url), 'utf8');
  assert.match(anger, /property="article:published_time" content="2026-12-09"/);
  assert.match(anger, /9 december 2026/);
  assert.match(anger, /när din inre känsla blir så stark/);
  assert.match(anger, /arbetar tillsammans successivt mot en bestående positiv förändring/);
  assert.doesNotMatch(anger, /När behöver jag söka annan hjälp|Om ilskan är ny, mycket stark/);
  assert.ok(index.includes(angerRoute));
  assert.ok(sitemap.includes(angerRoute));
  const onlineRoute = '/artiklar/fungerar-terapi-online';
  const online = await readFile(new URL(`../dist${onlineRoute}.html`, import.meta.url), 'utf8');
  assert.match(online, /Fungerar hypnoterapi online\? Fördelar, nackdelar och hur du förbereder dig/);
  assert.match(online, /65 procent fick en tydlig minskning/);
  assert.doesNotMatch(online, /inklusive samtalet före och efter hypnosen|I en mindre studie/);
  assert.match(online, /href="\/hypnoterapi-online"/);
  const faqRoute = '/artiklar/vanliga-fragor-om-hypnos';
  const faq = await readFile(new URL(`../dist${faqRoute}.html`, import.meta.url), 'utf8');
  assert.match(faq, /det som pågår under ytan/);
  assert.match(faq, /Fungerar hypnos, och finns det forskning\?/);
  assert.match(faq, /"@type":"FAQPage"/);
  assert.match(await readFile(new URL('../dist/fragor.html', import.meta.url), 'utf8'), /"@type":"FAQPage"/);
  assert.doesNotMatch(anger, /FAQPage/);
  for (const route of [onlineRoute, faqRoute]) {
    assert.ok(index.includes(route), route);
    assert.ok(sitemap.includes(route), route);
  }
  for (const slug of ['kanner-mig-nere', 'jag-vet-inte-vad-jag-vill-med-mitt-liv']) {
    const path = `/artiklar/${slug}`;
    await assert.rejects(readFile(new URL(`../dist${path}.html`, import.meta.url)), {code:'ENOENT'});
    assert.ok(!index.includes(path), path);
    assert.ok(!sitemap.includes(path), path);
  }
});
