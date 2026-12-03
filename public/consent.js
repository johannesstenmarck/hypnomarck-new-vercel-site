// Runs synchronously before React or any Google tag can load.
(() => {
  const key = "cookieConsent";
  const version = "2026-12-03";
  const maxAge = 180 * 24 * 60 * 60 * 1000;
  const measurementId = "G-L1S93XFX4K";
  const previewHost = !["hypnomarck.se", "www.hypnomarck.se"].includes(window.location.hostname);
  const listeners = new Set();
  const normalize = (value) => value === "granted" || value === "denied" ? value : null;
  const legacyDenial = { version, choice: "denied", updatedAt: Date.now() };
  // undefined means no override; null explicitly invalidates a stale choice.
  let volatileRecord;
  let expiryTimer;
  const parseRecord = (raw) => {
    // A previous refusal remains safe. An unversioned grant is never reused.
    if (raw === "denied") return legacyDenial;
    try {
      const record = JSON.parse(raw);
      if (record?.version !== version || !normalize(record.choice) ||
          !Number.isFinite(record.updatedAt) || record.updatedAt > Date.now() ||
          Date.now() - record.updatedAt >= maxAge) return null;
      return { version, choice: record.choice, updatedAt: record.updatedAt };
    } catch { return null; }
  };
  const readStorage = (storageName) => {
    try { return parseRecord(window[storageName].getItem(key)); }
    catch { return null; } // A blocked store must never imply consent.
  };
  const newest = (records) => records.filter(Boolean).sort((a, b) =>
    b.updatedAt - a.updatedAt || Number(b.choice === "denied") - Number(a.choice === "denied"))[0] || null;
  const readPersistedRecord = () => newest([
    readStorage("sessionStorage"), readStorage("localStorage"),
  ]);
  const readRecord = () => {
    if (volatileRecord === null) return null;
    return newest([readPersistedRecord(), parseRecord(JSON.stringify(volatileRecord))]);
  };
  function persistRecord(record) {
    const serialized = JSON.stringify(record);
    // Keep an in-memory refusal if both browser stores reject writes.
    volatileRecord = record;
    try {
      localStorage.setItem(key, serialized);
      try { sessionStorage.removeItem(key); } catch { /* Newer local record wins. */ }
      volatileRecord = undefined;
      return true;
    } catch {
      try {
        sessionStorage.setItem(key, serialized);
        volatileRecord = undefined;
        return true;
      } catch { /* The current document still honors the visitor's choice. */ }
    }
    return false;
  }
  let record = previewHost ? legacyDenial : readRecord();
  // If both stores are read-only, a later withdrawal could not replace an old
  // grant. Ask again instead of automatically reviving that stored grant.
  if (!previewHost && record?.choice === "granted" && !persistRecord(record)) {
    volatileRecord = null;
    record = null;
  }
  // Migrate only the safe legacy refusal, with a fixed expiry from migration.
  if (!previewHost && record === legacyDenial) persistRecord(record);
  let choice = record?.choice || null;
  let channel;
  try { channel = new BroadcastChannel("hypnomarck-statistics-consent"); }
  catch { /* Storage events remain available in browsers without this API. */ }
  let googleStarted = false;
  let externalContentStarted = false;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  const googleConsent = (value) => ({
    analytics_storage: value === "granted" ? "granted" : "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  window.gtag("consent", "default", googleConsent(choice));

  function deleteAnalyticsCookies() {
    const names = new Set(document.cookie.split(";").map((cookie) => cookie.split("=")[0].trim())
      .filter((name) => name === "_ga" || name.startsWith("_ga_")));
    // document.cookie exposes names, not scope. Expire both host-only cookies
    // and domain cookies, including hypnomarck.se / .hypnomarck.se on www.
    const domains = [""];
    const parts = window.location.hostname.split(".");
    for (let i = 0; i < parts.length - 1; i += 1) {
      const domain = parts.slice(i).join(".");
      domains.push(`; Domain=${domain}`, `; Domain=.${domain}`);
    }
    // GA defaults to /; also cover cookies created on ancestor paths.
    const paths = new Set(["/"]);
    const segments = window.location.pathname.split("/").filter(Boolean);
    for (let i = 1; i <= segments.length; i += 1) {
      const path = `/${segments.slice(0, i).join("/")}`;
      paths.add(path);
      paths.add(`${path}/`);
    }
    for (const name of names) {
      for (const domain of domains) {
        for (const path of paths) {
          document.cookie = `${name}=; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=${path}${domain}`;
        }
      }
    }
  }

  function startGoogle() {
    if (previewHost) return;
    window[`ga-disable-${measurementId}`] = false;
    if (googleStarted) return;
    googleStarted = true;
    window.gtag("js", new Date());
    window.gtag("config", measurementId, {
      cookie_expires: 15552000,
      cookie_update: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    document.head.appendChild(script);
  }

  function scheduleExpiry() {
    clearTimeout(expiryTimer);
    if (!record) return;
    // Browsers cap one timeout at roughly 25 days; recheck until the actual expiry.
    expiryTimer = setTimeout(() => applyRecord(readRecord()),
      Math.min(Math.max(0, record.updatedAt + maxAge - Date.now()), 2147483647));
  }

  function applyRecord(nextRecord) {
    record = nextRecord;
    const value = nextRecord?.choice || null;
    choice = value;
    // Disable collection immediately, even when gtag.js is still downloading.
    window[`ga-disable-${measurementId}`] = value !== "granted";
    window.gtag("consent", "update", googleConsent(value));
    if (value === "granted") startGoogle();
    else deleteAnalyticsCookies();
    listeners.forEach((listener) => listener());
    scheduleExpiry();
    if (value !== "granted" && (googleStarted || externalContentStarted)) {
      // Removing a script element cannot undo its timers/listeners/requests.
      // Only reload when the next document cannot restore a stale grant.
      if (readPersistedRecord()?.choice !== "granted") window.location.reload();
    }
  }

  function receiveRecord(nextRecord) {
    // Ignore a delayed message if this tab has already received a newer choice.
    if (record && nextRecord && record.updatedAt > nextRecord.updatedAt) return;
    if (nextRecord) persistRecord(nextRecord);
    else {
      volatileRecord = null;
      try { sessionStorage.removeItem(key); } catch { /* Never restore it in this document. */ }
    }
    applyRecord(nextRecord);
  }

  window.siteConsent = {
    getSnapshot: () => choice,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    setChoice(value) {
      if (!normalize(value)) throw new Error("Invalid consent choice");
      const nextRecord = { version, choice: value, updatedAt: Date.now() };
      persistRecord(nextRecord);
      // Also propagate withdrawal when a localStorage write fails. The other
      // tab stores its own fallback before deciding whether it can safely reload.
      try { channel?.postMessage(nextRecord); } catch { /* Current tab remains safe. */ }
      applyRecord(nextRecord);
    },
    markExternalContentStarted() { externalContentStarted = true; },
  };

  window.addEventListener("storage", (event) => {
    if (event.key !== key && event.key !== null) return;
    try { if (event.storageArea !== localStorage) return; } catch { return; }
    receiveRecord(event.key === null ? null : parseRecord(event.newValue));
  });
  if (channel) channel.onmessage = (event) => {
    const nextRecord = parseRecord(JSON.stringify(event.data));
    if (nextRecord) receiveRecord(nextRecord);
  };
  // Reconcile a document restored from the back/forward cache with other tabs.
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) applyRecord(readRecord());
  });
  window.addEventListener("focus", () => applyRecord(readRecord()));
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") applyRecord(readRecord());
  });

  if (choice === "granted") startGoogle();
  else {
    window[`ga-disable-${measurementId}`] = true;
    deleteAnalyticsCookies();
  }
  scheduleExpiry();
})();
