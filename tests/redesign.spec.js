import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';

// Every request is intercepted. Even the production-host test reads local
// build files and cannot reach real booking, analytics or media services.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('cookieConsent', 'denied'));
  await page.route('**/*', async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (!['127.0.0.1', 'hypnomarck.se'].includes(url.hostname)) return route.abort();
    if (request.method() !== 'GET') return route.fulfill({ status:503, json:{error:'Unexpected live request'} });
    const root = resolve('dist');
    const file = resolve(root, url.pathname === '/' ? 'index.html' : url.pathname.slice(1) + (extname(url.pathname) ? '' : '.html'));
    if (!file.startsWith(root + sep)) return route.abort();
    const contentType = { '.html':'text/html', '.js':'application/javascript', '.css':'text/css', '.jpg':'image/jpeg', '.png':'image/png', '.svg':'image/svg+xml', '.woff2':'font/woff2' }[extname(file)] || 'application/octet-stream';
    try { return await route.fulfill({ body:await readFile(file), contentType }); }
    catch { return route.fulfill({ status:404, body:'Not found' }); }
  });
});

test('QR entry survives refresh and reopens after closing on the same URL', async ({ page }) => {
  await page.goto('/boka?utm_source=qr');
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.locator('form')).toHaveCount(1);
  await expect(page.getByRole('textbox')).toHaveCount(3);
  await expect(page.locator('input[type="tel"]')).toHaveCount(0);
  await expect(page.locator('textarea, select, input[type="checkbox"]')).toHaveCount(0);
  await expect(page.getByLabel('Namn *', {exact:true})).toHaveAttribute('autocomplete', 'name');
  await expect(page.getByLabel('E-post *', {exact:true})).toHaveAttribute('autocomplete', 'email');
  await expect(page.getByLabel('Föredragna tider (frivilligt)', {exact:true})).not.toHaveAttribute('required', '');
  const privacy = page.getByRole('link', {name:'hur dina uppgifter hanteras (öppnas i ny flik)', exact:true});
  await expect(privacy).toHaveAttribute('href', '/integritet');
  await expect(privacy).toHaveAttribute('target', '_blank');
  await expect(page.getByLabel('Namn *', {exact:true})).toBeFocused();
  await page.reload();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  const trigger = page.getByRole('link', {name:'Boka gratis konsultation', exact:true});
  await trigger.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByLabel('Namn *', {exact:true}).press('Shift+Tab');
  await expect(page.getByRole('button', {name:'Stäng bokningsformuläret'})).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await expect(page).toHaveURL(/\/boka$/);
});

async function fillForm(page) {
  await page.getByLabel('Namn *', {exact:true}).fill('Testperson');
  await page.getByLabel('E-post *', {exact:true}).fill('preview@example.com');
}

test('preview submission validates fields and sends no request', async ({ page }) => {
  const calls = [];
  page.on('request', request => {if (request.method() === 'POST') calls.push(request.url());});
  await page.goto('/boka');
  await page.getByRole('button', {name:'Skicka bokningsförfrågan', exact:true}).click();
  await expect(page.getByRole('textbox', {name:'Namn *', exact:true})).toBeVisible();
  await fillForm(page);
  await page.getByRole('button', {name:'Skicka bokningsförfrågan', exact:true}).click();
  await expect(page.getByRole('status')).toContainText('ingen förfrågan har skickats');
  expect(calls).toEqual([]);
});

test('production-host booking preserves payload and API retry using only mocks', async ({ page }) => {
  const payloads = [];
  await page.route('**/api/send-booking', route => {
    payloads.push(route.request().postDataJSON());
    return route.fulfill({status:payloads.length === 1 ? 500 : 200, json:payloads.length === 1 ? {error:'Isolerat testfel'} : {ok:true,receiptSent:true}});
  });
  await page.goto('https://hypnomarck.se/boka');
  await fillForm(page);
  const submit = page.getByRole('button', {name:'Skicka bokningsförfrågan', exact:true});
  await submit.click();
  await expect(page.getByText('Isolerat testfel', {exact:true})).toBeVisible();
  await submit.click();
  await expect(page.getByRole('status')).toContainText('Tack för din förfrågan!');
  expect(payloads).toHaveLength(2);
  expect(payloads[0]).toEqual(payloads[1]);
  expect(payloads[1]).toEqual({name:'Testperson', email:'preview@example.com', preferredTimes:'', operationId:expect.stringMatching(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)});
  for (const field of ['phone', 'message', 'experience', 'consent']) expect(payloads[1]).not.toHaveProperty(field);
});

test('accepted inquiry with a failed receipt shows truthful success without another submit', async ({ page }) => {
  let requests = 0;
  await page.route('**/api/send-booking', route => {
    requests += 1;
    return route.fulfill({json:{ok:true,receiptSent:false}});
  });
  await page.goto('https://hypnomarck.se/boka');
  await fillForm(page);
  await page.getByRole('button', {name:'Skicka bokningsförfrågan', exact:true}).click();
  await expect(page.getByRole('status')).toContainText('Din förfrågan är mottagen.');
  await expect(page.getByRole('status')).toContainText('du behöver inte skicka förfrågan igen');
  await expect(page.getByRole('status')).not.toContainText('mottagningsbekräftelse har skickats');
  await expect(page.getByRole('button', {name:'Skicka bokningsförfrågan', exact:true})).toHaveCount(0);
  expect(requests).toBe(1);
});

test('a changed inquiry gets a new operation ID and an identical retry keeps it', async ({ page }) => {
  const payloads = [];
  await page.route('**/api/send-booking', route => {
    payloads.push(route.request().postDataJSON());
    return route.fulfill({status:payloads.length < 3 ? 502 : 200, json:payloads.length < 3 ? {error:`Testfel ${payloads.length}`} : {ok:true,receiptSent:true}});
  });
  await page.goto('https://hypnomarck.se/boka');
  await fillForm(page);
  const submit = page.getByRole('button', {name:'Skicka bokningsförfrågan', exact:true});
  await submit.click();
  await expect(page.getByRole('alert')).toHaveText('Testfel 1');
  await page.getByLabel('Föredragna tider (frivilligt)', {exact:true}).fill('Måndag eftermiddag');
  await submit.click();
  await expect(page.getByRole('alert')).toHaveText('Testfel 2');
  await submit.click();
  await expect(page.getByRole('status')).toContainText('Tack för din förfrågan!');
  expect(payloads[0].operationId).not.toBe(payloads[1].operationId);
  expect(payloads[1]).toEqual(payloads[2]);
});
