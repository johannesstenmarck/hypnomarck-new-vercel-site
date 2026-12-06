import { Resend } from "resend";

const PRODUCTION_ORIGINS = new Set(["https://hypnomarck.se", "https://www.hypnomarck.se"]);
const LOCAL_HOSTNAMES = new Set(["localhost", "127.0.0.1", "[::1]"]);
const ALLOWED_FIELDS = new Set(["name", "email", "preferredTimes", "message", "experience", "detailsConsent", "operationId"]);
const CONTROL_CHARACTERS = /[\u0000-\u001f\u007f]/;
const MESSAGE_CONTROL_CHARACTERS = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;
const EXPERIENCE_LABELS = Object.freeze({ none: "Ingen tidigare erfarenhet", hypnosis: "Hypnos", meditation: "Meditation", both: "Både hypnos och meditation" });
const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const MAIL_TIMEOUT_MS = 8000;

function escapeHtml(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function deployment(runtime) {
  const netlify = runtime?.provider === "netlify" || process.env.NETLIFY === "true" || process.env.CONTEXT !== undefined;
  const netlifyContext = runtime?.context ?? process.env.CONTEXT;
  const preview = (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") ||
    (process.env.VERCEL === "1" && process.env.VERCEL_ENV !== "production") ||
    (netlify && (netlifyContext !== "production" ||
      (process.env.CONTEXT !== undefined && process.env.CONTEXT !== "production")));
  return { preview, production: !preview && (process.env.VERCEL_ENV === "production" || (netlify && netlifyContext === "production")) };
}

function sameSiteRequest(req, production) {
  const origin = req.headers?.origin;
  if (typeof origin !== "string") return false;
  let url;
  try { url = new URL(origin); } catch { return false; }
  if (url.origin !== origin || url.username || url.password) return false;
  // The Web Request adapter supplies the destination URL from the platform,
  // never from a forwarded host or another client-controlled header.
  if (req.requestOrigin && url.origin !== req.requestOrigin) return false;
  const host = req.headers?.host;
  if (typeof host !== "string" || url.host.toLowerCase() !== host.toLowerCase()) return false;
  if (production) return PRODUCTION_ORIGINS.has(origin);
  return LOCAL_HOSTNAMES.has(url.hostname) && url.protocol === "http:";
}

function readContact(body) {
  if (!body || typeof body !== "object" || Array.isArray(body) ||
      Object.keys(body).some(key => !ALLOWED_FIELDS.has(key))) return null;
  if (typeof body.name !== "string" || typeof body.email !== "string" ||
      typeof body.operationId !== "string" || !UUID_V4.test(body.operationId) ||
      (body.preferredTimes !== undefined && typeof body.preferredTimes !== "string") ||
      (body.message !== undefined && typeof body.message !== "string") ||
      (body.experience !== undefined && typeof body.experience !== "string") ||
      (body.detailsConsent !== undefined && typeof body.detailsConsent !== "boolean")) return null;
  const name = body.name.trim();
  const email = body.email.trim();
  const preferredTimes = (body.preferredTimes || "").trim();
  const message = (body.message || "").replace(/\r\n?/g, "\n").trim();
  const experience = body.experience || "";
  if (message.length > 600 || MESSAGE_CONTROL_CHARACTERS.test(message)) return null;
  if (experience && !Object.hasOwn(EXPERIENCE_LABELS, experience)) return null;
  if ((message || experience) && body.detailsConsent !== true) return null;
  if (!name || name.length > 100 || !email || email.length > 254 || preferredTimes.length > 160) return null;
  if ([name, email, preferredTimes].some(value => CONTROL_CHARACTERS.test(value))) return null;
  if (!/^[^\s@<>(),;:"\\\[\]]+@[^\s@<>(),;:"\\\[\]]+\.[^\s@<>(),;:"\\\[\]]+$/.test(email)) return null;
  return { name, email, preferredTimes, message, experience, detailsConsent: Boolean(message || experience) && body.detailsConsent === true, operationId: body.operationId.toLowerCase() };
}

async function sendMail(resend, message, idempotencyKey) {
  const result = await resend.emails.send(message, {
    idempotencyKey,
    signal: AbortSignal.timeout(MAIL_TIMEOUT_MS)
  });
  if (result?.error || !result?.data?.id) throw new Error("Delivery not confirmed");
}

export default async function handler(req, res, runtime) {
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }
  // Preview deployments must not deliver mail even when their API is called directly.
  const environment = deployment(runtime);
  if (environment.preview) {
    return res.status(403).json({ ok: false, error: "Bokning kan inte skickas från en förhandsversion." });
  }
  if (!sameSiteRequest(req, environment.production)) {
    return res.status(403).json({ ok: false, error: "Förfrågan måste skickas från webbplatsens formulär." });
  }
  if (typeof req.headers?.["content-type"] !== "string" ||
      !/^application\/json(?:\s*;|$)/i.test(req.headers["content-type"])) {
    return res.status(415).json({ ok: false, error: "Förfrågan måste skickas som JSON." });
  }
  let submittedBody;
  try { submittedBody = typeof req.readBody === "function" ? await req.readBody() : req.body; }
  catch (error) {
    if (error?.code === "BODY_TOO_LARGE") return res.status(413).json({ ok: false, error: "Förfrågan är för stor." });
    if (error?.code === "BODY_TIMEOUT") return res.status(408).json({ ok: false, error: "Förfrågan tog för lång tid att läsa. Försök igen." });
    return res.status(400).json({ ok: false, error: "Ogiltig förfrågan." });
  }
  if (typeof submittedBody === "string" && submittedBody.length > 4096) {
    return res.status(413).json({ ok: false, error: "Förfrågan är för stor." });
  }
  let body;
  try { body = typeof submittedBody === "string" ? JSON.parse(submittedBody) : submittedBody; }
  catch { return res.status(400).json({ ok: false, error: "Ogiltig förfrågan." }); }
  const contact = readContact(body);
  if (!contact) {
    return res.status(400).json({ ok: false, error: "Kontrollera dina uppgifter och samtycket om du har fyllt i de frivilliga frågorna. Om formuläret är gammalt, ladda om sidan." });
  }
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    return res.status(503).json({ ok: false, error: "Förfrågan kan inte skickas just nu. Mejla info@hypnomarck.se." });
  }
  const { name, email, preferredTimes, message, experience, detailsConsent, operationId } = contact;
  const from = process.env.RESEND_FROM?.trim() || "Hypnomarck <info@hypnomarck.se>";
  const adminTo = process.env.BOOKING_NOTIFY_EMAIL?.trim() || "info@hypnomarck.se";
  const detailsText = detailsConsent ? `\nVad klienten vill ha hjälp med: ${message || "Inte angivet"}\nTidigare erfarenhet: ${EXPERIENCE_LABELS[experience] || "Inte angivet"}\nUttryckligt samtycke för de frivilliga uppgifterna: Ja (formulärversion 2026-12-06)` : "";
  const detailsHtml = detailsConsent ? `<tr><th style="text-align:left;padding-right:12px">Vad klienten vill ha hjälp med</th><td style="white-space:pre-wrap">${escapeHtml(message || "Inte angivet")}</td></tr><tr><th style="text-align:left;padding-right:12px">Tidigare erfarenhet</th><td>${escapeHtml(EXPERIENCE_LABELS[experience] || "Inte angivet")}</td></tr><tr><th style="text-align:left;padding-right:12px">Uttryckligt samtycke</th><td>Ja, för de frivilliga uppgifterna (formulärversion 2026-12-06)</td></tr>` : "";
  const textAdmin = `Ny konsultationsförfrågan från hypnomarck.se.\n\nNamn: ${name}\nE-post: ${email}\nFöredragna tider: ${preferredTimes || "Inte angivet"}${detailsText}`;
  const htmlAdmin = `<p>Ny konsultationsförfrågan från hypnomarck.se.</p>
<table style="border-collapse:collapse;max-width:560px">
<tr><th style="text-align:left;padding-right:12px">Namn</th><td>${escapeHtml(name)}</td></tr>
<tr><th style="text-align:left;padding-right:12px">E-post</th><td>${escapeHtml(email)}</td></tr>
<tr><th style="text-align:left;padding-right:12px">Föredragna tider</th><td>${escapeHtml(preferredTimes || "Inte angivet")}</td></tr>
${detailsHtml}
</table>`;
  const visitorText = "Tack för din förfrågan!\n\nDet här är en automatisk mottagningsbekräftelse. Jag återkommer personligen via e-post med förslag på tid för konsultationen. Ingen tid är bokad ännu.\n\nMed vänlig hälsning,\nJohannes Stenmarck\nHypnomarck\ninfo@hypnomarck.se";
  const visitorHtml = "<p>Tack för din förfrågan!</p><p>Det här är en automatisk mottagningsbekräftelse. Jag återkommer personligen via e-post med förslag på tid för konsultationen. Ingen tid är bokad ännu.</p><p>Med vänlig hälsning,<br>Johannes Stenmarck<br>Hypnomarck<br>info@hypnomarck.se</p>";
  try {
    const resend = new Resend(key);
    // The receipt must not be sent before the actual inquiry is accepted.
    // Reusing an operation ID after an uncertain result keeps retries safe.
    await sendMail(resend, { from, to: adminTo, replyTo: email, subject: "Ny konsultationsförfrågan från hypnomarck.se", text: textAdmin, html: htmlAdmin }, `booking/${operationId}/admin`);
    let receiptSent = true;
    try {
      await sendMail(resend, { from, to: email, replyTo: adminTo, subject: "Din konsultationsförfrågan är mottagen", text: visitorText, html: visitorHtml }, `booking/${operationId}/visitor`);
    } catch { receiptSent = false; }
    return res.status(200).json({ ok: true, receiptSent });
  } catch {
    return res.status(502).json({ ok: false, error: "Förfrågan kunde inte bekräftas just nu. Försök igen med samma uppgifter eller mejla info@hypnomarck.se." });
  }
}
