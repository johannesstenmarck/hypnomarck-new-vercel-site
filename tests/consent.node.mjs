import { readFileSync } from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

// Exercise the actual early-loading production script without a browser,
// network requests, real storage, or Google code. Browser UI/cookie-scope
// assertions live separately in consent.spec.js.
const source = readFileSync(new URL("../public/consent.js", import.meta.url), "utf8");
const now = Date.now();
const maxAge = 180 * 24 * 60 * 60 * 1000;
const version = "2026-12-03";
const channels = new Set();
const savedChoice = (choice, updatedAt = now - 1000, policyVersion = version) =>
  JSON.stringify({ version: policyVersion, choice, updatedAt });

beforeEach(() => channels.clear());

function harness({
  initial = null,
  fallback = null,
  localMap = null,
  readOnly = false,
  localWriteBlocked = false,
  blocked = false,
  preview = false,
  cookies = "_ga=old; _ga_OLD=old; essential=keep",
} = {}) {
  const local = localMap || new Map(initial === null ? [] : [["cookieConsent", initial]]);
  const session = new Map(fallback === null ? [] : [["cookieConsent", fallback]]);
  let time = now;
  let reloads = 0;
  const events = {};
  const scripts = [];
  const cookieWrites = [];
  const timers = new Map();

  function storage(map, isLocal) {
    return {
      getItem(key) {
        if (blocked) throw new Error("Storage blocked");
        return map.get(key) ?? null;
      },
      setItem(key, value) {
        if (blocked || readOnly || (isLocal && localWriteBlocked)) throw new Error("Storage read-only");
        map.set(key, value);
      },
      removeItem(key) {
        if (blocked || readOnly) throw new Error("Storage read-only");
        map.delete(key);
      },
    };
  }

  const localStorage = storage(local, true);
  const sessionStorage = storage(session, false);
  const addEventListener = (name, listener) => (events[name] ||= []).push(listener);
  const window = {
    location: {
      hostname: preview ? "127.0.0.1" : "www.hypnomarck.se",
      pathname: "/om-hypnos",
      reload() { reloads += 1; },
    },
    localStorage,
    sessionStorage,
    addEventListener,
  };
  const document = {
    visibilityState: "visible",
    head: { appendChild(script) { scripts.push(script); } },
    createElement() { return {}; },
    addEventListener,
  };
  Object.defineProperty(document, "cookie", {
    get() { return cookies; },
    set(value) {
      cookieWrites.push(value);
      if (value.includes("Max-Age=0")) {
        const name = value.split("=")[0];
        cookies = cookies.split(";").map(part => part.trim())
          .filter(part => part.split("=")[0] !== name).join("; ");
      }
    },
  });
  class Clock extends Date {
    static now() { return time; }
  }
  class BroadcastChannel {
    constructor() { channels.add(this); }
    postMessage(data) {
      for (const other of channels) if (other !== this) other.onmessage?.({ data });
    }
  }

  vm.runInNewContext(source, {
    window, document, localStorage, sessionStorage, BroadcastChannel, Date: Clock,
    setTimeout(fn, delay) {
      const id = Symbol();
      timers.set(id, { fn, delay });
      return id;
    },
    clearTimeout(id) { timers.delete(id); },
  }, { filename: "public/consent.js" });

  return {
    window, document, local, session, scripts, cookieWrites, timers,
    get choice() { return window.siteConsent.getSnapshot(); },
    get reloads() { return reloads; },
    choose(value) { window.siteConsent.setChoice(value); },
    advance(ms) {
      time += ms;
      for (const listener of events.focus || []) listener();
    },
    storageEvent(value) {
      for (const listener of events.storage || []) {
        listener({ storageArea: localStorage, key: "cookieConsent", newValue: value });
      }
    },
    calls() { return window.dataLayer.map(args => Array.from(args)); },
  };
}

test("fresh visit fails closed and clears existing GA cookies", () => {
  const h = harness();
  assert.equal(h.choice, null);
  assert.equal(h.scripts.length, 0);
  assert.equal(h.window["ga-disable-G-L1S93XFX4K"], true);
  assert(h.cookieWrites.some(value => value.startsWith("_ga=")));
  assert.equal(h.document.cookie, "essential=keep");
});

test("an unversioned grant is never reused", () => {
  const h = harness({ initial: "granted" });
  assert.equal(h.choice, null);
  assert.equal(h.scripts.length, 0);
});

test("a legacy denial migrates to the current version without loading Google", () => {
  const h = harness({ initial: "denied" });
  assert.equal(h.choice, "denied");
  assert.deepEqual(JSON.parse(h.local.get("cookieConsent")), { version, choice: "denied", updatedAt: now });
  assert.equal(h.scripts.length, 0);
});

test("valid consent has fixed cookie expiry and disables advertising and Google Signals", () => {
  const initial = savedChoice("granted");
  const h = harness({ initial });
  assert.equal(h.choice, "granted");
  assert.equal(h.local.get("cookieConsent"), initial, "A visit must not extend consent");
  assert.equal(h.scripts.length, 1);
  assert.equal(h.scripts[0].src, "https://www.googletagmanager.com/gtag/js?id=G-L1S93XFX4K");
  const config = h.calls().find(([command]) => command === "config")[2];
  assert.equal(config.cookie_expires, 15552000);
  assert.equal(config.cookie_update, false);
  assert.equal(config.allow_google_signals, false);
  assert.equal(config.allow_ad_personalization_signals, false);
  const consent = h.calls().find(([command]) => command === "consent")[2];
  assert.equal(consent.analytics_storage, "granted");
  assert.equal(consent.ad_storage, "denied");
  assert.equal(consent.ad_user_data, "denied");
  assert.equal(consent.ad_personalization, "denied");
});

for (const [label, value] of [
  ["expired", savedChoice("granted", now - maxAge)],
  ["old policy version", savedChoice("granted", now, "2026-11-01")],
  ["future timestamp", savedChoice("granted", now + maxAge)],
  ["malformed", "{}"],
]) {
  test(`${label} record requires a fresh choice`, () => {
    const h = harness({ initial: value });
    assert.equal(h.choice, null);
    assert.equal(h.scripts.length, 0);
    assert.equal(h.window["ga-disable-G-L1S93XFX4K"], true);
  });
}

test("explicit denial disables collection, cleans cookie scopes and reloads safely", () => {
  const h = harness({ initial: savedChoice("granted") });
  h.choose("denied");
  assert.equal(h.choice, "denied");
  assert.equal(h.window["ga-disable-G-L1S93XFX4K"], true);
  assert.equal(h.reloads, 1);
  assert.equal(JSON.parse(h.local.get("cookieConsent")).choice, "denied");
  assert(h.cookieWrites.some(value => value.includes("Domain=.hypnomarck.se")));
  assert(h.cookieWrites.some(value => value.includes("Path=/om-hypnos")));
  assert.equal(h.document.cookie, "essential=keep");
});

test("session fallback supersedes an old local grant after a failed write", () => {
  const h = harness({ initial: savedChoice("granted"), localWriteBlocked: true });
  h.choose("denied");
  assert.equal(h.choice, "denied");
  assert.equal(JSON.parse(h.session.get("cookieConsent")).choice, "denied");
  assert.equal(JSON.parse(h.local.get("cookieConsent")).choice, "granted");
  assert.equal(h.reloads, 1, "The session fallback makes reload safe");
});

test("read-only browser stores cannot revive a previous grant", () => {
  const h = harness({ initial: savedChoice("granted"), readOnly: true });
  assert.equal(h.choice, null);
  assert.equal(h.scripts.length, 0);
  h.choose("denied");
  assert.equal(h.choice, "denied");
});

test("fully blocked storage keeps a usable in-memory denial", () => {
  const h = harness({ blocked: true });
  assert.equal(h.choice, null);
  h.choose("denied");
  h.advance(1000);
  assert.equal(h.choice, "denied");
  assert.equal(h.scripts.length, 0);
});

test("a storage event replaces a stale session fallback grant", () => {
  const h = harness({ initial: savedChoice("granted"), fallback: savedChoice("granted") });
  h.storageEvent(savedChoice("denied", now));
  assert.equal(h.choice, "denied");
  assert.equal(h.session.has("cookieConsent"), false);
  assert.equal(h.reloads, 1);
});

test("broadcast withdrawal survives failed local writes in both tabs", () => {
  const localMap = new Map([["cookieConsent", savedChoice("granted")]]);
  const a = harness({ localMap, localWriteBlocked: true });
  const b = harness({ localMap, localWriteBlocked: true });
  b.choose("denied");
  assert.equal(a.choice, "denied");
  assert.equal(b.choice, "denied");
  assert.equal(JSON.parse(a.session.get("cookieConsent")).choice, "denied");
  assert.equal(JSON.parse(b.session.get("cookieConsent")).choice, "denied");
  assert.equal(a.reloads, 1);
  assert.equal(b.reloads, 1);
});

test("expiry while the page is open disables collection and requires a new choice", () => {
  const h = harness({ initial: savedChoice("granted", now - maxAge + 5000) });
  assert.equal(h.choice, "granted");
  assert.equal([...h.timers.values()][0].delay, 5000);
  h.advance(6000);
  assert.equal(h.choice, null);
  assert.equal(h.window["ga-disable-G-L1S93XFX4K"], true);
  assert.equal(h.reloads, 1);
  assert.equal(h.timers.size, 0);
});

test("preview hosts never load Google even after explicit acceptance", () => {
  const h = harness({ preview: true });
  h.choose("granted");
  assert.equal(h.scripts.length, 0);
});

test("invalid decisions are rejected without changing consent", () => {
  const h = harness();
  assert.throws(() => h.choose("maybe"), /Invalid consent choice/);
  assert.equal(h.choice, null);
  assert.equal(h.scripts.length, 0);
});
