# Regression checks

Run `npm ci`, `npx playwright install chromium`, then `npm test`.
The Playwright configuration builds the site and starts Vite preview.
To use an installed browser, set `PLAYWRIGHT_CHANNEL=chrome` or `msedge`.
To use an already running local preview, set `CONSENT_PREVIEW_URL` to its origin;
build the site before testing. This also avoids Windows process-tree shutdown
issues with a runner-managed npm server.

Booking, analytics and SEO tests serve local `dist` files under the mocked
production origin `https://hypnomarck.se`. Booking API responses are intercepted;
unhandled writes and external requests are blocked. Consent tests similarly
serve the local preview under `https://www.hypnomarck.se` and mock third-party
responses. No real mail or analytics are sent.

The current booking contract is required name and email plus optional preferred
times. Tests cover permanent `/boka` direct entry and refresh, QR query strings,
return navigation, normal booking links, modal focus and Escape, validation,
API failure/retry, and consent-aware fixed booking events without form values.
Metadata tests cover every prerendered public page with JavaScript disabled,
unique titles and content, descriptions, canonicals, and subsequent React
navigation without duplicate metadata.

`public/consent.js` initializes before React. Saved choices are JSON records
containing `version`, `choice` and `updatedAt`; the current version is
`2026-12-03`, valid for at most 180 days. Legacy grants are not reused. Consent
coverage includes expiry, denial, withdrawal, re-acceptance, storage failures,
cookie domain/path removal and cross-tab changes. Google loads only after
statistics consent; advertising consent stays denied. YouTube is a separate,
per-playback choice, and Instagram is an ordinary link.

Run `npm run test:booking-api` for the isolated server contract tests with mocked
Resend. Consent-core Node tests also run without a browser. Use `npx playwright
test --list` to check browser-test imports and collection without launching one.

In this Windows session the headless Edge process was blocked before page load
by the named-pipe/elevator launch failure. Browser tests were updated and
collected, but have not been reported as executed successfully. Separate manual
browser checks do not replace the automated suite.
