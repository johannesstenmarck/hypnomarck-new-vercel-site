import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { createContext, SourceTextModule, SyntheticModule } from 'node:vm';

const source = await readFile(new URL('../api/send-booking.js', import.meta.url), 'utf8');

async function isolatedHandler({ env = {}, deliver } = {}) {
  const sent = [];
  let clients = 0;
  const context = createContext({ URL, process: { env: { RESEND_API_KEY: 'isolated-test-key', VERCEL_ENV: 'production', ...env } } });
  const resend = new SyntheticModule(['Resend'], function () {
    this.setExport('Resend', class {
      constructor() { clients += 1; }
      emails = { send: async message => {
        sent.push(message);
        return deliver ? deliver(message) : { data: { id: 'isolated-test' }, error: null };
      } };
    });
  }, { context });
  const module = new SourceTextModule(source, { context });
  await module.link(specifier => {
    assert.equal(specifier, 'resend');
    return resend;
  });
  await module.evaluate();
  return { handler: module.namespace.default, sent, clients: () => clients };
}

function response() {
  return {
    statusCode: 200,
    headers: {},
    setHeader(name, value) { this.headers[name] = value; },
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; }
  };
}

const validContact = { name: 'Testperson', email: 'preview@example.com' };
function request(body = validContact, overrides = {}) {
  return {
    method: 'POST', body,
    headers: { origin: 'https://hypnomarck.se', host: 'hypnomarck.se', 'content-type': 'application/json' },
    ...overrides
  };
}
async function invoke(isolated, req = request()) {
  const res = response();
  await isolated.handler(req, res);
  return res;
}

// The only mail provider available in this test file is the in-memory mock above.
test('minimal name and email contact is accepted without optional fields', async () => {
  const isolated = await isolatedHandler();
  const res = await invoke(isolated);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.headers['Cache-Control'], 'no-store');
  assert.equal(isolated.sent.length, 2);
  assert.equal(isolated.sent[0].replyTo, validContact.email);
  assert.equal(isolated.sent[1].to, validContact.email);
  assert.match(isolated.sent[0].text, /Föredragna tider: Inte angivet/);
});

test('admin receives only trimmed contact fields; receipt never echoes submitted content', async () => {
  const isolated = await isolatedHandler();
  const body = { name: ' <b>Lin & Ada</b> ', email: ' lin+test@example.com ', preferredTimes: ' tisdag 16:45 ' };
  const res = await invoke(isolated, request(JSON.stringify(body)));
  assert.equal(res.statusCode, 200);
  const [admin, visitor] = isolated.sent;
  assert.match(admin.text, /Namn: <b>Lin & Ada<\/b>/);
  assert.match(admin.text, /Föredragna tider: tisdag 16:45/);
  assert.match(admin.html, /&lt;b&gt;Lin &amp; Ada&lt;\/b&gt;/);
  assert.doesNotMatch(admin.html, /<b>Lin/);
  assert.equal(admin.replyTo, 'lin+test@example.com');
  assert.equal(admin.subject, 'Ny konsultationsförfrågan från hypnomarck.se');
  for (const privateValue of ['Lin & Ada', 'lin+test@example.com', 'tisdag 16:45']) {
    assert.ok(!visitor.text.includes(privateValue));
    assert.ok(!visitor.html.includes(privateValue));
  }
  assert.match(visitor.text, /automatisk mottagningsbekräftelse/);
  assert.match(visitor.text, /Jag återkommer personligen via e-post med förslag på tid/);
  assert.match(visitor.text, /Ingen tid är bokad ännu/);
  for (const mail of isolated.sent) assert.doesNotMatch(mail.text + mail.html, /24 timmar|Telefon|Tidigare terapi|Hjälpbehov/);
});

test('old sensitive fields and any unknown field are rejected before creating a mail client', async () => {
  const isolated = await isolatedHandler();
  for (const key of ['message', 'experience', 'therapyHistory', 'phone', 'consent', 'unexpected']) {
    const res = await invoke(isolated, request({ ...validContact, [key]: 'must not be ingested or forwarded' }));
    assert.equal(res.statusCode, 400, key);
    assert.equal(res.body.ok, false);
    assert.ok(!JSON.stringify(res.body).includes('must not be ingested'));
  }
  assert.equal(isolated.clients(), 0);
  assert.equal(isolated.sent.length, 0);
});

test('required contact fields, types and size limits are validated', async () => {
  const isolated = await isolatedHandler();
  const invalid = [
    {}, { ...validContact, name: '' }, { ...validContact, email: '' },
    { ...validContact, name: 7 }, { ...validContact, email: ['preview@example.com'] },
    { ...validContact, preferredTimes: null }, { ...validContact, preferredTimes: {} },
    { ...validContact, name: 'x'.repeat(101) },
    { ...validContact, email: `${'x'.repeat(244)}@example.com` },
    { ...validContact, preferredTimes: 'x'.repeat(161) }, null, []
  ];
  for (const body of invalid) {
    assert.equal((await invoke(isolated, request(body))).statusCode, 400, JSON.stringify(body));
  }
  assert.equal(isolated.sent.length, 0);
});

test('invalid email and header/control-character injection cannot reach mail', async () => {
  const isolated = await isolatedHandler();
  for (const email of ['bad', 'x@y', 'x y@example.com', 'a@example.com,b@example.com', 'x@example.com\r\nBcc: other@example.com', '<x>@example.com']) {
    assert.equal((await invoke(isolated, request({ ...validContact, email }))).statusCode, 400, email);
  }
  for (const body of [{ ...validContact, name: 'Lin\nAda' }, { ...validContact, preferredTimes: 'tisdag\u0000kväll' }]) {
    assert.equal((await invoke(isolated, request(body))).statusCode, 400);
  }
  assert.equal(isolated.sent.length, 0);
});

test('malformed, oversized or non-JSON requests cannot reach mail', async () => {
  const isolated = await isolatedHandler();
  assert.equal((await invoke(isolated, request('{'))).statusCode, 400);
  assert.equal((await invoke(isolated, request('x'.repeat(4097)))).statusCode, 413);
  const headers = { origin: 'https://hypnomarck.se', host: 'hypnomarck.se', 'content-type': 'text/plain' };
  assert.equal((await invoke(isolated, request(validContact, { headers }))).statusCode, 415);
  const methodRes = await invoke(isolated, request(undefined, { method: 'GET' }));
  assert.equal(methodRes.statusCode, 405);
  assert.equal(methodRes.headers.Allow, 'POST');
  assert.equal(isolated.sent.length, 0);
});

test('Vercel nonproduction API refuses mail even with a spoofed production origin', async () => {
  for (const env of [{ VERCEL_ENV: 'preview' }, { VERCEL_ENV: 'development' }, { VERCEL: '1', VERCEL_ENV: undefined }]) {
    const isolated = await isolatedHandler({ env });
    const res = await invoke(isolated);
    assert.equal(res.statusCode, 403);
    assert.equal(isolated.clients(), 0);
    assert.equal(isolated.sent.length, 0);
  }
});

test('production accepts matching canonical origins and rejects absent, foreign or mismatched origins', async () => {
  const isolated = await isolatedHandler();
  for (const headers of [
    { host: 'hypnomarck.se' },
    { host: 'hypnomarck.se', origin: 'null' },
    { host: 'hypnomarck.se', origin: 'https://example.com' },
    { host: 'hypnomarck.se', origin: 'https://hypnomarck.se.example.com' },
    { host: 'hypnomarck.se', origin: 'https://hypnomarck.se/' },
    { host: 'hypnomarck.se', origin: 'https://user:pass@hypnomarck.se' },
    { host: 'hypnomarck.se', origin: 'http://hypnomarck.se' },
    { host: 'other.vercel.app', origin: 'https://hypnomarck.se' },
    { host: '127.0.0.1:4190', origin: 'http://127.0.0.1:4190' }
  ]) {
    assert.equal((await invoke(isolated, request(validContact, { headers: { ...headers, 'content-type': 'application/json' } }))).statusCode, 403);
  }
  assert.equal(isolated.sent.length, 0);
  for (const host of ['hypnomarck.se', 'www.hypnomarck.se']) {
    const headers = { host, origin: `https://${host}`, 'content-type': 'application/json; charset=utf-8' };
    assert.equal((await invoke(isolated, request(validContact, { headers }))).statusCode, 200);
  }
  assert.equal(isolated.sent.length, 4);
});

test('local tests allow matching loopback host and port but refuse cross-port and remote origins', async () => {
  const isolated = await isolatedHandler({ env: { VERCEL_ENV: undefined } });
  for (const host of ['127.0.0.1:4190', 'localhost:3000', '[::1]:4190']) {
    const headers = { host, origin: `http://${host}`, 'content-type': 'application/json' };
    assert.equal((await invoke(isolated, request(validContact, { headers }))).statusCode, 200, host);
  }
  for (const origin of ['http://127.0.0.1:4191', 'https://127.0.0.1:4190', 'https://hypnomarck.se']) {
    const headers = { host: '127.0.0.1:4190', origin, 'content-type': 'application/json' };
    assert.equal((await invoke(isolated, request(validContact, { headers }))).statusCode, 403, origin);
  }
  assert.equal(isolated.sent.length, 6);
});

test('missing credentials and provider failures return generic errors without a false receipt', async () => {
  const missing = await isolatedHandler({ env: { RESEND_API_KEY: undefined } });
  assert.equal((await invoke(missing)).statusCode, 503);
  assert.equal(missing.sent.length, 0);
  for (const deliver of [
    async () => ({ error: { message: 'Provider secret and private content' } }),
    async () => { throw new Error('Provider secret and private content'); }
  ]) {
    const isolated = await isolatedHandler({ deliver });
    const res = await invoke(isolated);
    assert.equal(res.statusCode, 502);
    assert.equal(res.body.ok, false);
    assert.ok(!JSON.stringify(res.body).includes('Provider secret'));
    assert.doesNotMatch(JSON.stringify(res.body), /mottagningsbekräftelse.*skickats/);
  }
});
