import { Resend } from "resend";

const PRODUCTION_ORIGINS = new Set(["https://hypnomarck.se", "https://www.hypnomarck.se"]);
const LOCAL_HOSTNAMES = new Set(["localhost", "127.0.0.1", "[::1]"]);
const ALLOWED_FIELDS = new Set(["name", "email", "preferredTimes"]);
const CONTROL_CHARACTERS = /[\u0000-\u001f\u007f]/;

function escapeHtml(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function sameSiteRequest(req) {
  const origin = req.headers?.origin;
  if (typeof origin !== "string") return false;
  let url;
  try { url = new URL(origin); } catch { return false; }
  if (url.origin !== origin || url.username || url.password) return false;
  const host = req.headers?.host;
  if (typeof host !== "string" || url.host.toLowerCase() !== host.toLowerCase()) return false;
  if (process.env.VERCEL_ENV === "production") return PRODUCTION_ORIGINS.has(origin);
  return LOCAL_HOSTNAMES.has(url.hostname) && url.protocol === "http:";
}

function readContact(body) {
  if (!body || typeof body !== "object" || Array.isArray(body) ||
      Object.keys(body).some(key => !ALLOWED_FIELDS.has(key))) return null;
  if (typeof body.name !== "string" || typeof body.email !== "string" ||
      (body.preferredTimes !== undefined && typeof body.preferredTimes !== "string")) return null;
  const name = body.name.trim();
  const email = body.email.trim();
  const preferredTimes = (body.preferredTimes || "").trim();
  if (!name || name.length > 100 || !email || email.length > 254 || preferredTimes.length > 160) return null;
  if ([name, email, preferredTimes].some(value => CONTROL_CHARACTERS.test(value))) return null;
  if (!/^[^\s@<>(),;:"\\\[\]]+@[^\s@<>(),;:"\\\[\]]+\.[^\s@<>(),;:"\\\[\]]+$/.test(email)) return null;
  return { name, email, preferredTimes };
}

export default async function handler(req, res) {
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }
  // Preview deployments must not deliver mail even when their API is called directly.
  if ((process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") ||
      (process.env.VERCEL === "1" && process.env.VERCEL_ENV !== "production")) {
    return res.status(403).json({ ok: false, error: "Bokning kan inte skickas från en förhandsversion." });
  }
  if (!sameSiteRequest(req)) {
    return res.status(403).json({ ok: false, error: "Förfrågan måste skickas från webbplatsens formulär." });
  }
  if (typeof req.headers?.["content-type"] !== "string" ||
      !/^application\/json(?:\s*;|$)/i.test(req.headers["content-type"])) {
    return res.status(415).json({ ok: false, error: "Förfrågan måste skickas som JSON." });
  }
  if (typeof req.body === "string" && req.body.length > 4096) {
    return res.status(413).json({ ok: false, error: "Förfrågan är för stor." });
  }
  let body;
  try { body = typeof req.body === "string" ? JSON.parse(req.body) : req.body; }
  catch { return res.status(400).json({ ok: false, error: "Ogiltig förfrågan." }); }
  const contact = readContact(body);
  if (!contact) {
    return res.status(400).json({ ok: false, error: "Kontrollera namn, e-post och eventuella tider. Om formuläret är gammalt, ladda om sidan." });
  }
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    return res.status(503).json({ ok: false, error: "Förfrågan kan inte skickas just nu. Mejla info@hypnomarck.se." });
  }
  const { name, email, preferredTimes } = contact;
  const from = process.env.RESEND_FROM?.trim() || "Hypnomarck <info@hypnomarck.se>";
  const adminTo = process.env.BOOKING_NOTIFY_EMAIL?.trim() || "info@hypnomarck.se";
  const textAdmin = `Ny konsultationsförfrågan från hypnomarck.se.\n\nNamn: ${name}\nE-post: ${email}\nFöredragna tider: ${preferredTimes || "Inte angivet"}`;
  const htmlAdmin = `<p>Ny konsultationsförfrågan från hypnomarck.se.</p>
<table style="border-collapse:collapse;max-width:560px">
<tr><th style="text-align:left;padding-right:12px">Namn</th><td>${escapeHtml(name)}</td></tr>
<tr><th style="text-align:left;padding-right:12px">E-post</th><td>${escapeHtml(email)}</td></tr>
<tr><th style="text-align:left;padding-right:12px">Föredragna tider</th><td>${escapeHtml(preferredTimes || "Inte angivet")}</td></tr>
</table>`;
  const visitorText = "Tack för din förfrågan!\n\nDet här är en automatisk mottagningsbekräftelse. Jag återkommer personligen via e-post med förslag på tid för konsultationen. Ingen tid är bokad ännu.\n\nMed vänlig hälsning,\nJohannes Stenmarck\nHypnomarck\ninfo@hypnomarck.se";
  const visitorHtml = "<p>Tack för din förfrågan!</p><p>Det här är en automatisk mottagningsbekräftelse. Jag återkommer personligen via e-post med förslag på tid för konsultationen. Ingen tid är bokad ännu.</p><p>Med vänlig hälsning,<br>Johannes Stenmarck<br>Hypnomarck<br>info@hypnomarck.se</p>";
  try {
    const resend = new Resend(key);
    const [adminResult, visitorResult] = await Promise.all([
      resend.emails.send({ from, to: adminTo, replyTo: email, subject: "Ny konsultationsförfrågan från hypnomarck.se", text: textAdmin, html: htmlAdmin }),
      resend.emails.send({ from, to: email, replyTo: adminTo, subject: "Din konsultationsförfrågan är mottagen", text: visitorText, html: visitorHtml })
    ]);
    if (adminResult.error || visitorResult.error) throw new Error("Delivery failed");
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(502).json({ ok: false, error: "Förfrågan kunde inte skickas just nu. Försök igen eller mejla info@hypnomarck.se." });
  }
}
