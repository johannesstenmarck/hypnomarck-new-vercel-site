import handleBooking from "../../api/send-booking.js";

// Enforced at the edge across function instances; not an in-memory counter.
export const config = {
  path: "/api/send-booking",
  rateLimit: {
    windowLimit: 5,
    windowSize: 180,
    aggregateBy: ["ip", "domain"]
  }
};

const MAX_BODY_BYTES = 4096;
const BODY_READ_MS = 5000;

function bodyError(code) {
  return Object.assign(new Error("Request body rejected"), { code });
}

export async function readLimitedBody(request) {
  const declaredLength = request.headers.get("content-length");
  if (declaredLength !== null && (!/^\d+$/.test(declaredLength) || Number(declaredLength) > MAX_BODY_BYTES)) {
    throw bodyError("BODY_TOO_LARGE");
  }
  if (!request.body) return "";
  const reader = request.body.getReader();
  const chunks = [];
  let length = 0;
  let timer;
  const deadline = new Promise((_, reject) => {
    timer = setTimeout(() => reject(bodyError("BODY_TIMEOUT")), BODY_READ_MS);
  });
  try {
    while (true) {
      const { done, value } = await Promise.race([reader.read(), deadline]);
      if (done) break;
      length += value.byteLength;
      if (length > MAX_BODY_BYTES) throw bodyError("BODY_TOO_LARGE");
      chunks.push(value);
    }
    const bytes = new Uint8Array(length);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return await new Response(bytes).text();
  } catch (error) {
    void reader.cancel().catch(() => {});
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

// Reuse the booking contract and mail flow; only translate platform envelopes.
// Netlify supplies deploy.context at runtime, unlike build-only environment vars.
export default async function sendBooking(request, context) {
  const url = new URL(request.url);
  if (url.pathname !== "/api/send-booking") {
    return new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });
  }
  const headers = Object.fromEntries(request.headers);
  headers.host = url.host;
  const responseHeaders = new Headers();
  let status = 200;
  let response;
  const res = {
    setHeader(name, value) { responseHeaders.set(name, value); },
    status(code) { status = code; return this; },
    json(body) {
      response = new Response(JSON.stringify(body), { status, headers: responseHeaders });
      return response;
    }
  };
  await handleBooking({
    method: request.method,
    headers,
    requestOrigin: url.origin,
    readBody: () => readLimitedBody(request)
  }, res, { provider: "netlify", context: context?.deploy?.context });
  return response;
}
