import assert from "node:assert/strict";
import test from "node:test";
import { readLimitedBody } from "../netlify/functions/send-booking.mjs";

test("body reader accepts UTF-8 input without changing its text", async () => {
  const text = JSON.stringify({ name: "Åsa", email: "asa@example.com" });
  assert.equal(await readLimitedBody(new Request("https://hypnomarck.se/api/send-booking", { method: "POST", body: text })), text);
});

test("oversized declared body is rejected before the stream is read", async () => {
  let read = false;
  await assert.rejects(readLimitedBody({
    headers: new Headers({ "content-length": "4097" }),
    get body() { read = true; throw new Error("must not read"); }
  }), { code: "BODY_TOO_LARGE" });
  assert.equal(read, false);
});

test("chunked body is bounded by bytes even with a false small content-length", async () => {
  let cancelled = false;
  const stream = new ReadableStream({
    start(controller) { controller.enqueue(new Uint8Array(4096)); controller.enqueue(new Uint8Array(1)); },
    cancel() { cancelled = true; }
  });
  await assert.rejects(readLimitedBody({ headers: new Headers({ "content-length": "1" }), body: stream }), { code: "BODY_TOO_LARGE" });
  assert.equal(cancelled, true);
});

test("multibyte text cannot bypass the byte limit", async () => {
  const body = "å".repeat(2049);
  await assert.rejects(readLimitedBody(new Request("https://hypnomarck.se/api/send-booking", { method: "POST", body })), { code: "BODY_TOO_LARGE" });
});

test("a stalled body times out and releases its stream", async () => {
  let cancelled = false;
  const stream = new ReadableStream({ cancel() { cancelled = true; } });
  await assert.rejects(readLimitedBody({ headers: new Headers(), body: stream }), { code: "BODY_TIMEOUT" });
  assert.equal(cancelled, true);
});
