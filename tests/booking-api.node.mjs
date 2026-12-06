import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { createContext, SourceTextModule, SyntheticModule } from 'node:vm';
import { Resend as InstalledResend } from 'resend';

const source = await readFile(new URL('../api/send-booking.js', import.meta.url), 'utf8');
const netlifySource = await readFile(new URL('../netlify/functions/send-booking.mjs', import.meta.url), 'utf8');

async function isolatedHandler({ env = {}, deliver, timeoutSignal } = {}) {
  const sent = [];
  const mailOptions = [];
  let clients = 0;
  const context = createContext({ URL, Headers, Response, TextDecoder, setTimeout, clearTimeout, AbortSignal: { timeout: timeoutSignal || (milliseconds => AbortSignal.timeout(milliseconds)) }, process: { env: { RESEND_API_KEY: 'isolated-test-key', VERCEL_ENV: 'production', ...env } } });
  const resend = new SyntheticModule(['Resend'], function () {
    this.setExport('Resend', class {
      constructor() { clients += 1; }
      emails = { send: async (message, options) => {
        sent.push(message);
        mailOptions.push(options);
        return deliver ? deliver(message, options) : { data: { id: 'isolated-test' }, error: null };
      } };
    });
  }, { context });
  const module = new SourceTextModule(source, { context });
  await module.link(specifier => {
    assert.equal(specifier, 'resend');
    return resend;
  });
  await module.evaluate();
  const netlifyModule = new SourceTextModule(netlifySource, { context });
  await netlifyModule.link(specifier => {
    assert.equal(specifier, '../../api/send-booking.js');
    return module;
  });
  await netlifyModule.evaluate();
  return { handler: module.namespace.default, netlifyHandler: netlifyModule.namespace.default, sent, mailOptions, clients: () => clients };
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

const operationId = 'c0dedd00-69a9-4b9d-a47c-fd2620614675';
const validContact = { name: 'Testperson', email: 'preview@example.com', operationId };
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
  assert.equal(res.body.receiptSent, true);
  assert.equal(res.headers['Cache-Control'], 'no-store');
  assert.equal(isolated.sent.length, 2);
  assert.equal(isolated.sent[0].replyTo, validContact.email);
  assert.equal(isolated.sent[1].to, validContact.email);
  assert.match(isolated.sent[0].text, /Föredragna tider: Inte angivet/);
});

test('optional multiline details reach only the admin after explicit consent, through the Netlify adapter', async () => {
  const isolated = await isolatedHandler({ env: { VERCEL_ENV: undefined } });
  const message = ' Jag vill kunna hålla presentationer.\r\n<script>alert("synthetic")</script> & lugn. ';
  const res = await isolated.netlifyHandler(webRequest({ ...validContact, message, experience: 'both', detailsConsent: true }), productionContext);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true, receiptSent: true });
  const [admin, visitor] = isolated.sent;
  assert.match(admin.text, /Jag vill kunna hålla presentationer\.\n<script>/);
  assert.match(admin.text, /Tidigare erfarenhet: Både hypnos och meditation/);
  assert.match(admin.text, /Uttryckligt samtycke.*Ja/);
  assert.match(admin.html, /&lt;script&gt;alert\(&quot;synthetic&quot;\)&lt;\/script&gt; &amp; lugn\./);
  assert.doesNotMatch(admin.html, /<script>/);
  assert.doesNotMatch(visitor.text + visitor.html, /presentationer|synthetic|meditation|samtycke/);
});

test('each prior-experience option and message alone work; optional answers require consent', async () => {
  const isolated = await isolatedHandler();
  for (const fields of [{ message: 'Ett kort svar' }, ...['none', 'hypnosis', 'meditation', 'both'].map(experience => ({ experience }))]) {
    for (const detailsConsent of [undefined, false]) {
      assert.equal((await invoke(isolated, request({ ...validContact, ...fields, detailsConsent }))).statusCode, 400);
    }
  }
  assert.equal(isolated.clients(), 0);
  for (const fields of [{ message: 'Ett kort svar' }, ...['none', 'hypnosis', 'meditation', 'both'].map(experience => ({ experience }))]) {
    assert.equal((await invoke(isolated, request({ ...validContact, ...fields, detailsConsent: true }))).statusCode, 200);
  }
  assert.equal(isolated.sent.length, 10);
});

test('admin receives only trimmed contact fields; receipt never echoes submitted content', async () => {
  const isolated = await isolatedHandler();
  const body = { name: ' <b>Lin & Ada</b> ', email: ' lin+test@example.com ', preferredTimes: ' tisdag 16:45 ', operationId };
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

test('phone, obsolete and unknown fields are rejected before creating a mail client', async () => {
  const isolated = await isolatedHandler();
  for (const key of ['therapyHistory', 'phone', 'consent', 'unexpected']) {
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
    { ...validContact, preferredTimes: 'x'.repeat(161) },
    { ...validContact, message: [] }, { ...validContact, experience: 2 },
    { ...validContact, message: 'x'.repeat(601), detailsConsent: true },
    { ...validContact, message: 'a\u0000b', detailsConsent: true },
    { ...validContact, experience: 'constructor', detailsConsent: true },
    { ...validContact, experience: 'other', detailsConsent: true },
    { ...validContact, detailsConsent: 'true' }, null, []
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

const netlifyEnv = { VERCEL_ENV: undefined, NETLIFY: 'true', CONTEXT: 'production' };
const productionContext = { deploy: { context: 'production' } };
function webRequest(body = validContact, { url = 'https://hypnomarck.se/api/send-booking', method = 'POST', headers = {} } = {}) {
  return new Request(url, {
    method,
    headers: { origin: 'https://hypnomarck.se', 'content-type': 'application/json', ...headers },
    ...(method === 'GET' || method === 'HEAD' ? {} : { body: typeof body === 'string' ? body : JSON.stringify(body) })
  });
}

test('Netlify production environment uses the same canonical-origin contract', async () => {
  const isolated = await isolatedHandler({ env: netlifyEnv });
  assert.equal((await invoke(isolated)).statusCode, 200);
  assert.equal(isolated.sent.length, 2);
});

test('Netlify nonproduction and missing deployment context refuse mail even with canonical origin', async () => {
  for (const context of ['deploy-preview', 'branch-deploy', 'preview-server', 'dev', undefined]) {
    const isolated = await isolatedHandler({ env: { ...netlifyEnv, CONTEXT: context } });
    const res = await invoke(isolated);
    assert.equal(res.statusCode, 403, String(context));
    assert.equal(isolated.clients(), 0);
    assert.equal(isolated.sent.length, 0);
  }
});

test('Netlify Web Request adapter sends minimal contact using trusted runtime deployment metadata', async () => {
  // Netlify build variables need not be present in Functions runtime.
  const isolated = await isolatedHandler({ env: { VERCEL_ENV: undefined } });
  for (const host of ['hypnomarck.se', 'www.hypnomarck.se']) {
    const req = webRequest({ ...validContact, preferredTimes: 'Onsdag eftermiddag' }, {
      url: `https://${host}/api/send-booking`, headers: { origin: `https://${host}` }
    });
    const res = await isolated.netlifyHandler(req, productionContext);
    assert.ok(res instanceof Response);
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { ok: true, receiptSent: true });
    assert.equal(res.headers.get('cache-control'), 'no-store');
    assert.match(res.headers.get('content-type'), /application\/json/);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  }
  assert.equal(isolated.sent.length, 4);
  assert.match(isolated.sent[0].text, /Föredragna tider: Onsdag eftermiddag/);
  assert.doesNotMatch(isolated.sent[1].text + isolated.sent[1].html, /Testperson|preview@example.com|Onsdag eftermiddag/);
});

test('Netlify adapter blocks preview, missing or conflicting contexts before reading the body', async () => {
  for (const { env, context } of [
    { env: netlifyEnv, context: { deploy: { context: 'deploy-preview' } } },
    { env: { VERCEL_ENV: undefined }, context: { deploy: { context: 'branch-deploy' } } },
    { env: { VERCEL_ENV: undefined }, context: undefined },
    { env: { ...netlifyEnv, CONTEXT: 'deploy-preview' }, context: productionContext },
    { env: { ...netlifyEnv, VERCEL_ENV: 'preview' }, context: productionContext }
  ]) {
    const isolated = await isolatedHandler({ env });
    const req = webRequest();
    const res = await isolated.netlifyHandler(req, context);
    assert.equal(res.status, 403);
    assert.equal(req.bodyUsed, false);
    assert.equal(isolated.clients(), 0);
    assert.equal(isolated.sent.length, 0);
  }
});

test('Netlify adapter checks origin against the actual destination URL instead of forwarded host headers', async () => {
  const isolated = await isolatedHandler({ env: netlifyEnv });
  for (const options of [
    { headers: { origin: 'https://example.com' } },
    { headers: { origin: 'null' } },
    { headers: { origin: '' } },
    { headers: { origin: 'https://www.hypnomarck.se' } },
    { url: 'https://site-name.netlify.app/api/send-booking', headers: { host: 'hypnomarck.se', 'x-forwarded-host': 'hypnomarck.se' } },
    { url: 'http://hypnomarck.se/api/send-booking' },
    { url: 'http://localhost:8888/api/send-booking', headers: { origin: 'http://localhost:8888' } }
  ]) {
    const req = webRequest(validContact, options);
    const res = await isolated.netlifyHandler(req, productionContext);
    assert.equal(res.status, 403);
    assert.equal(req.bodyUsed, false);
  }
  assert.equal(isolated.sent.length, 0);
});

test('Netlify adapter preserves method, JSON, allowlist and body-size validation', async () => {
  const isolated = await isolatedHandler({ env: netlifyEnv });
  const methodRes = await isolated.netlifyHandler(webRequest(undefined, { method: 'GET' }), productionContext);
  assert.equal(methodRes.status, 405);
  assert.equal(methodRes.headers.get('allow'), 'POST');
  for (const [req, status] of [
    [webRequest(validContact, { headers: { 'content-type': 'text/plain' } }), 415],
    [webRequest('{'), 400],
    [webRequest({ ...validContact, message: 'must not be forwarded' }), 400],
    [webRequest('x'.repeat(4097)), 413]
  ]) {
    const res = await isolated.netlifyHandler(req, productionContext);
    assert.equal(res.status, status);
    assert.equal((await res.json()).ok, false);
  }
  const consumed = webRequest();
  await consumed.text();
  assert.equal((await isolated.netlifyHandler(consumed, productionContext)).status, 400);
  assert.equal(isolated.clients(), 0);
  assert.equal(isolated.sent.length, 0);
});

test('Netlify adapter preserves a generic mail-provider failure without a false success', async () => {
  const isolated = await isolatedHandler({ env: netlifyEnv, deliver: async () => { throw new Error('Private provider error'); } });
  const res = await isolated.netlifyHandler(webRequest(), productionContext);
  assert.equal(res.status, 502);
  const body = await res.json();
  assert.equal(body.ok, false);
  assert.ok(!JSON.stringify(body).includes('Private provider error'));
});

test('operation IDs are required UUIDv4 values and never forwarded as mail content', async () => {
  const isolated = await isolatedHandler();
  for (const id of [undefined, '', 'not-a-uuid', 'c0dedd00-69a9-1b9d-a47c-fd2620614675', operationId + '\r\n', 42]) {
    assert.equal((await invoke(isolated, request({ ...validContact, operationId: id }))).statusCode, 400);
  }
  assert.equal(isolated.sent.length, 0);
  assert.equal((await invoke(isolated, request({ ...validContact, operationId: operationId.toUpperCase() }))).statusCode, 200);
  assert.equal(isolated.mailOptions[0].idempotencyKey, `booking/${operationId}/admin`);
  assert.equal(isolated.mailOptions[1].idempotencyKey, `booking/${operationId}/visitor`);
  for (const mail of isolated.sent) assert.ok(!(mail.text + mail.html + mail.subject).includes(operationId));
});

test('admin must be accepted before a visitor receipt is attempted', async () => {
  let releaseAdmin;
  const isolated = await isolatedHandler({ deliver: async message => {
    if (message.to === 'info@hypnomarck.se') return new Promise(resolve => { releaseAdmin = resolve; });
    return { data: { id: 'visitor' }, error: null };
  } });
  const pending = invoke(isolated);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(isolated.sent.length, 1);
  assert.equal(isolated.sent[0].to, 'info@hypnomarck.se');
  releaseAdmin({ data: { id: 'admin' }, error: null });
  const res = await pending;
  assert.equal(res.body.receiptSent, true);
  assert.equal(isolated.sent.length, 2);
});

test('admin rejection never sends a false visitor confirmation', async () => {
  const isolated = await isolatedHandler({ deliver: async () => ({ data: null, error: { message: 'Rejected' } }) });
  const res = await invoke(isolated);
  assert.equal(res.statusCode, 502);
  assert.equal(res.body.ok, false);
  assert.match(res.body.error, /kunde inte bekräftas/);
  assert.equal(isolated.sent.length, 1);
  assert.equal(isolated.sent[0].to, 'info@hypnomarck.se');
});

test('receipt failure is a received inquiry and does not ask the visitor to resubmit', async () => {
  const isolated = await isolatedHandler({ deliver: async message => message.to === 'info@hypnomarck.se'
    ? { data: { id: 'admin' }, error: null }
    : { data: null, error: { message: 'Receipt failed' } } });
  const res = await invoke(isolated);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.receiptSent, false);
  assert.equal(res.body.error, undefined);
  assert.equal(isolated.sent.length, 2);
});

test('retry after an unknown admin result reuses provider keys without duplicate acceptance', async () => {
  const accepted = new Map();
  let loseFirstResponse = true;
  const isolated = await isolatedHandler({ deliver: async (message, options) => {
    if (accepted.has(options.idempotencyKey)) return accepted.get(options.idempotencyKey);
    const result = { data: { id: `accepted-${accepted.size}` }, error: null };
    accepted.set(options.idempotencyKey, result);
    if (message.to === 'info@hypnomarck.se' && loseFirstResponse) {
      loseFirstResponse = false;
      throw new Error('Connection closed after acceptance');
    }
    return result;
  } });
  assert.equal((await invoke(isolated)).statusCode, 502);
  assert.equal(isolated.sent.length, 1);
  const retry = await invoke(isolated);
  assert.equal(retry.statusCode, 200);
  assert.equal(retry.body.receiptSent, true);
  assert.equal(accepted.size, 2);
  assert.equal(isolated.mailOptions[0].idempotencyKey, isolated.mailOptions[1].idempotencyKey);
  assert.notEqual(isolated.mailOptions[1].idempotencyKey, isolated.mailOptions[2].idempotencyKey);
});

test('each provider request has a bounded timeout; admin timeout sends no receipt', async () => {
  const timeouts = [];
  const isolated = await isolatedHandler({
    timeoutSignal: milliseconds => {
      timeouts.push(milliseconds);
      const controller = new AbortController();
      setTimeout(() => controller.abort(new Error('Synthetic timeout')), 5);
      return controller.signal;
    },
    deliver: async (_message, { signal }) => new Promise((_resolve, reject) => {
      signal.addEventListener('abort', () => reject(signal.reason), { once: true });
    })
  });
  const res = await invoke(isolated);
  assert.equal(res.statusCode, 502);
  assert.deepEqual(timeouts, [8000]);
  assert.equal(isolated.sent.length, 1);
});

test('receipt timeout returns promptly with truthful partial success', async () => {
  const timeouts = [];
  const isolated = await isolatedHandler({
    timeoutSignal: milliseconds => {
      timeouts.push(milliseconds);
      const controller = new AbortController();
      setTimeout(() => controller.abort(new Error('Synthetic timeout')), 5);
      return controller.signal;
    },
    deliver: async (message, { signal }) => message.to === 'info@hypnomarck.se'
      ? { data: { id: 'admin' }, error: null }
      : new Promise((_resolve, reject) => signal.addEventListener('abort', () => reject(signal.reason), { once: true }))
  });
  const res = await invoke(isolated);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.receiptSent, false);
  assert.deepEqual(timeouts, [8000, 8000]);
});

test('bounded body-reader errors keep their intended status without reaching mail', async () => {
  const isolated = await isolatedHandler();
  for (const [code, status] of [['BODY_TOO_LARGE', 413], ['BODY_TIMEOUT', 408], ['UNKNOWN', 400]]) {
    const res = await invoke(isolated, request(validContact, { readBody: async () => { const error = new Error('Private detail'); error.code = code; throw error; } }));
    assert.equal(res.statusCode, status);
    assert.ok(!JSON.stringify(res.body).includes('Private detail'));
  }
  assert.equal(isolated.sent.length, 0);
});

test('installed Resend SDK forwards idempotency and abort signal to a fully mocked transport', async () => {
  const originalFetch = globalThis.fetch;
  const calls = [];
  const controller = new AbortController();
  globalThis.fetch = async (url, options) => {
    assert.equal(String(url), 'https://api.resend.com/emails');
    calls.push(options);
    return new Response(JSON.stringify({ id: 'mocked-provider-id' }), { headers: { 'content-type': 'application/json' } });
  };
  try {
    const result = await new InstalledResend('synthetic-review-key').emails.send({
      from: 'sender@example.com', to: 'recipient@example.com', subject: 'Local transport test', text: 'Synthetic only'
    }, { idempotencyKey: `booking/${operationId}/admin`, signal: controller.signal });
    assert.equal(result.data.id, 'mocked-provider-id');
    assert.equal(calls.length, 1);
    assert.equal(calls[0].signal, controller.signal);
    assert.equal(new Headers(calls[0].headers).get('idempotency-key'), `booking/${operationId}/admin`);
  } finally { globalThis.fetch = originalFetch; }
});
