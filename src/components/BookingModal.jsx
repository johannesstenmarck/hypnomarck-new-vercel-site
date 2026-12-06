import { useState, useEffect, useRef } from "react";
import { trackBookingEvent } from "../analytics.js";

const emptyForm = () => ({ name: "", email: "", message: "", experience: "", detailsConsent: false, preferredTimes: "" });

export default function BookingModal({ open, onClose }) {
  const dialog = useRef(null);
  const operation = useRef(null);
  const preview = typeof window !== "undefined" && !["hypnomarck.se", "www.hypnomarck.se"].includes(window.location.hostname);
  const [phase, setPhase] = useState("form");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [receiptSent, setReceiptSent] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const hasDetails = Boolean(form.message.trim() || form.experience);

  useEffect(() => {
    if (!open) {
      setPhase("form");
      setError("");
      setSubmitting(false);
      setForm(emptyForm());
      setReceiptSent(false);
      operation.current = null;
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    const node = dialog.current;
    document.body.style.overflow = "hidden";
    node.showModal();
    node.querySelector("#booking-name")?.focus();
    return () => { node.close(); document.body.style.overflow = overflow; previous?.focus(); };
  }, [open]);
  useEffect(() => { if (open && phase === "thanks") dialog.current?.querySelector(".booking-thanks")?.focus(); }, [open, phase]);

  if (!open) return null;

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;
    setError("");
    setSubmitting(true);
    if (preview) { setSubmitting(false); setPhase("thanks"); return; }
    const contact = { name: form.name.trim(), email: form.email.trim(), preferredTimes: form.preferredTimes.trim(), ...(hasDetails ? { message: form.message.trim(), experience: form.experience, detailsConsent: form.detailsConsent } : {}) };
    const signature = JSON.stringify(contact);
    let pendingOperation;
    let timeout;
    const controller = new AbortController();
    try {
      if (operation.current?.signature !== signature) operation.current = { signature, id: crypto.randomUUID() };
      pendingOperation = operation.current;
      const payload = { ...contact, operationId: pendingOperation.id };
      timeout = setTimeout(() => controller.abort(), 20000);
      const res = await fetch("/api/send-booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      if (!(res.headers.get("content-type") || "").includes("application/json")) {
        throw new Error("Förfrågan kunde inte skickas just nu. Försök igen eller mejla info@hypnomarck.se.");
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) throw new Error(json.error || "Förfrågan kunde inte skickas just nu.");
      if (operation.current !== pendingOperation) return;
      setReceiptSent(json.receiptSent === true);
      setPhase("thanks");
      trackBookingEvent("generate_lead");
    } catch (err) {
      if (pendingOperation && operation.current !== pendingOperation) return;
      setError(err.name === "AbortError" ? "Det tog för lång tid att få svar. Försök igen med samma uppgifter eller mejla info@hypnomarck.se." : err.message || "Något gick fel. Försök igen eller mejla info@hypnomarck.se.");
    } finally {
      clearTimeout(timeout);
      if (!pendingOperation || operation.current === pendingOperation) setSubmitting(false);
    }
  }

  return <dialog ref={dialog} className="booking-overlay" aria-labelledby="booking-title" onCancel={event => { event.preventDefault(); onClose(); }}>
    <div className="booking-heading">
      <h3 id="booking-title">Boka gratis konsultation</h3>
      <button type="button" onClick={onClose} aria-label="Stäng bokningsformuläret">
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
      </button>
    </div>
    <div className="booking-body">
      {preview && <p className="booking-preview">Förhandsversion. Inga uppgifter skickas eller sparas.</p>}
      {phase === "thanks" ? <div className="booking-thanks" role="status" tabIndex={-1}>
        <h4>{preview ? "Så fungerar första kontakten." : "Tack för din förfrågan!"}</h4>
        <p>{preview ? "När tjänsten är publicerad skickas en automatisk mottagningsbekräftelse. Jag återkommer sedan personligen via e-post med förslag på tid för konsultationen. Detta var ett test; ingen förfrågan har skickats och ingen tid har bokats." : receiptSent ? "Din förfrågan är mottagen och en automatisk mottagningsbekräftelse har skickats via e-post. Jag återkommer personligen via e-post med förslag på tid för konsultationen. Ingen tid är bokad ännu." : "Din förfrågan är mottagen. Mottagningsbekräftelsen via e-post kunde inte skickas, men du behöver inte skicka förfrågan igen. Jag återkommer personligen via e-post med förslag på tid för konsultationen. Ingen tid är bokad ännu."}</p>
        <p className="mt-6 text-base">Med vänlig hälsning<br />Johannes Stenmarck – Hypnomarck</p>
        <button className="button" type="button" onClick={onClose}>Stäng</button>
      </div> : <>
        <p className="text-stone-600 mb-6 leading-relaxed">Lämna namn och e-post så återkommer jag personligen via e-post med förslag på tid. Konsultationen är kostnadsfri och tar cirka 30 minuter. En förfrågan är inte en bekräftad bokning.</p>
        <form className="space-y-4" onSubmit={handleSubmit}>
          {error && <p className="booking-form-error text-red-600 text-sm text-center" role="alert">{error}</p>}
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-2" htmlFor="booking-name">Namn *</label>
            <input id="booking-name" name="name" type="text" required autoComplete="name" maxLength={100} value={form.name} onChange={event => setForm(current => ({ ...current, name: event.target.value }))} className="w-full px-4 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700" placeholder="Ditt namn" />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-2" htmlFor="booking-email">E-post *</label>
            <input id="booking-email" name="email" type="email" required autoComplete="email" maxLength={254} value={form.email} onChange={event => setForm(current => ({ ...current, email: event.target.value }))} className="w-full px-4 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700" placeholder="din@epost.se" />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-2" htmlFor="booking-message">Vad vill du ha hjälp med? (frivilligt)</label>
            <textarea id="booking-message" name="message" rows={4} maxLength={600} value={form.message} onChange={event => setForm(current => ({ ...current, message: event.target.value, detailsConsent: false }))} className="w-full px-4 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700" placeholder="Berätta kort med dina egna ord" aria-describedby="booking-message-help" />
            <p className="text-sm" id="booking-message-help">Du väljer själv hur mycket du vill berätta. Du kan också vänta tills vi hörs.</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-2" htmlFor="booking-experience">Har du tidigare erfarenhet av hypnos eller meditation? (frivilligt)</label>
            <select id="booking-experience" name="experience" value={form.experience} onChange={event => setForm(current => ({ ...current, experience: event.target.value, detailsConsent: false }))} className="w-full px-4 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700">
              <option value="">Välj ett alternativ</option>
              <option value="none">Ingen tidigare erfarenhet</option>
              <option value="hypnosis">Hypnos</option>
              <option value="meditation">Meditation</option>
              <option value="both">Både hypnos och meditation</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-2" htmlFor="booking-times">Föredragna tider (frivilligt)</label>
            <input id="booking-times" name="preferredTimes" type="text" maxLength={160} value={form.preferredTimes} onChange={event => setForm(current => ({ ...current, preferredTimes: event.target.value }))} className="w-full px-4 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700" placeholder="Till exempel vardagar på eftermiddagen" aria-describedby="booking-times-help" />
            <p className="text-sm" id="booking-times-help">Till exempel vilka dagar eller tider på dagen som brukar passa dig.</p>
          </div>
          <p className="text-sm text-stone-600">Jag använder uppgifterna för att svara på din förfrågan och ordna ett första samtal. Läs <a href="/integritet" target="_blank" rel="noopener noreferrer">hur dina uppgifter hanteras (öppnas i ny flik)</a>.</p>
          {hasDetails && <div>
            <label className="flex items-start gap-3" htmlFor="booking-details-consent">
              <input id="booking-details-consent" name="detailsConsent" type="checkbox" required checked={form.detailsConsent} onChange={event => setForm(current => ({ ...current, detailsConsent: event.target.checked }))} aria-describedby="booking-consent-help" />
              <span>Jag samtycker till att det jag frivilligt berättar om mitt hjälpbehov och min tidigare erfarenhet, även eventuella hälsouppgifter, används för att besvara min förfrågan.</span>
            </label>
            <p className="text-sm" id="booking-consent-help">Du kan återkalla samtycket genom att mejla info@hypnomarck.se. Du kan också lämna de två frågorna tomma och ändå be om en konsultation.</p>
          </div>}
          <button type="submit" disabled={submitting} className="w-full px-6 py-3 bg-emerald-700 text-white rounded-full hover:bg-emerald-800 transition text-lg font-medium disabled:opacity-60">{submitting ? "Skickar…" : "Skicka bokningsförfrågan"}</button>
        </form>
        <p className="text-xs text-stone-500 mt-4 text-center">När förfrågan har skickats får du en automatisk mottagningsbekräftelse via e-post. Därefter återkommer jag personligen med förslag på tid.</p>
      </>}
    </div>
  </dialog>;
}
