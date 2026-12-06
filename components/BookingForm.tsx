"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import Field, { GroupError, aria } from "./Field";
import Icon from "./Icon";
import { ANY, doctorsFor, services, times } from "@/lib/data";
import { buildIcs, prettyDate } from "@/lib/ics";
import { bookingSchema, firstErrors, suggestEmail } from "@/lib/validation";

type F = { service: string; doctor: string; date: string; time: string; name: string; email: string; phone: string; notes: string; consent: boolean };
type Done = { ref: string; doctor: string; emailed: boolean; manageToken?: string; f: F };
const STEPS = ["Visit", "Your details", "Review"];
const FIELDS: string[][] = [["service", "doctor", "date", "time"], ["name", "email", "phone", "notes"], ["consent"]];
const isoDay = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const chipLabel = (iso: string, i: number) => { const d = new Date(iso + "T00:00:00"); return [i === 0 ? "Today" : i === 1 ? "Tomorrow" : d.toLocaleDateString("en-GB", { weekday: "short" }), d.toLocaleDateString("en-GB", { day: "numeric", month: "short" })]; };

function validate(f: F) {
  const r = bookingSchema.safeParse(f);
  const e: Record<string, string> = r.success ? {} : firstErrors(r.error);
  if (!f.consent) e.consent = "Please confirm that you agree to the terms and privacy policy.";
  return e;
}

export default function BookingForm({ initial = {} }: { initial?: Partial<Pick<F, "service" | "doctor" | "date" | "time">> }) {
  const [step, setStep] = useState(0);
  const [f, setF] = useState<F>({ service: "", doctor: ANY, date: "", time: "", name: "", email: "", phone: "", notes: "", consent: false, ...initial });
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [server, setServer] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState("");
  const [slots, setSlots] = useState<string[] | null>(null);
  const [nonce, setNonce] = useState(0);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<Done | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const prev = useRef({ step: 0, done: false });
  const days = useMemo(() => Array.from({ length: 10 }, (_, i) => isoDay(i)), []);
  const errors = useMemo(() => validate(f), [f]);
  const err = (k: string) => server[k] ?? (touched[k] ? errors[k] : undefined);
  const svc = services.find((s) => s.slug === f.service);
  const pool = f.service ? doctorsFor(f.service) : [];
  const sug = suggestEmail(f.email);

  function set<K extends keyof F>(k: K, v: F[K]) {
    setF((p) => {
      const n = { ...p, [k]: v };
      if (k === "service" && p.doctor !== ANY && !doctorsFor(v as string).some((d) => d.name === p.doctor)) n.doctor = ANY;
      if (k === "service" || k === "doctor" || k === "date") n.time = "";
      return n;
    });
    setServer(({ [k]: _x, ...rest }) => rest);
    setBanner("");
  }
  const blur = (k: string) => () => setTouched((t) => ({ ...t, [k]: true }));

  useEffect(() => {
    if (!f.date || !f.service || !/^\d{4}-\d{2}-\d{2}$/.test(f.date)) { setSlots(null); return; }
    const ctl = new AbortController();
    setSlots(null);
    fetch(`/api/slots?${new URLSearchParams({ date: f.date, doctor: f.doctor, service: f.service })}`, { signal: ctl.signal })
      .then((r) => r.json())
      .then((d) => { const s: string[] = d.slots ?? []; setSlots(s); setF((p) => (p.time && !s.includes(p.time) ? { ...p, time: "" } : p)); })
      .catch((e) => { if (e.name !== "AbortError") { setSlots([]); setBanner("We couldn’t check availability. Please try again."); } });
    return () => ctl.abort();
  }, [f.date, f.doctor, f.service, nonce]);

  useEffect(() => {
    if (prev.current.step === step && prev.current.done === !!done) return; // nothing changed, so don't move the page
    prev.current = { step, done: !!done };
    heading.current?.scrollIntoView({ block: "start", behavior: "smooth" });
    heading.current?.focus({ preventScroll: true });
  }, [step, done]);

  function next() {
    const keys = FIELDS[step];
    setTouched((t) => ({ ...t, ...Object.fromEntries(keys.map((k) => [k, true])) }));
    const bad = keys.find((k) => errors[k]);
    if (bad) { document.getElementById(bad)?.focus(); return; }
    setStep(step + 1);
  }

  async function submit() {
    const bad = Object.keys(errors);
    if (bad.length) { setTouched(Object.fromEntries(bad.map((k) => [k, true]))); setStep(Math.max(0, FIELDS.findIndex((ks) => ks.some((k) => errors[k])))); return; }
    setBusy(true); setBanner("");
    try {
      const { consent: _c, ...payload } = f;
      const res = await fetch("/api/bookings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json().catch(() => ({}));
      if (res.status === 201) { setDone({ ref: data.ref, doctor: data.doctor, emailed: !!data.emailed, manageToken: data.manageToken, f }); return; }
      if (res.status === 400 && data.fields) {
        setServer(data.fields); setTouched((t) => ({ ...t, ...Object.fromEntries(Object.keys(data.fields).map((k) => [k, true])) }));
        setStep(Math.max(0, FIELDS.findIndex((ks) => ks.some((k) => data.fields[k])))); setBanner(data.error); return;
      }
      if (res.status === 409) { setF((p) => ({ ...p, time: "" })); setNonce((n) => n + 1); setStep(0); setBanner(data.error ?? "That time was just booked. Please pick another."); return; }
      setBanner(data.error ?? "Something went wrong. Please try again.");
    } catch { setBanner("We couldn’t reach the server. Check your connection and try again."); }
    finally { setBusy(false); }
  }

  function reset() { setDone(null); setStep(0); setF((p) => ({ ...p, service: "", doctor: ANY, date: "", time: "", notes: "", consent: false })); setTouched({}); setServer({}); setBanner(""); }
  function download(d: Done) {
    const blob = new Blob([buildIcs({ ref: d.ref, doctor: d.doctor, date: d.f.date, time: d.f.time })], { type: "text/calendar" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "meridian-visit.ics"; a.click(); URL.revokeObjectURL(a.href);
  }

  if (done) {
    const s = services.find((x) => x.slug === done.f.service)!;
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-line bg-white p-7 shadow-card sm:p-10">
        <span className="grid h-14 w-14 place-items-center rounded-full bg-brand text-white"><Icon name="check" className="h-7 w-7" strokeWidth={2.5} /></span>
        <h2 ref={heading} tabIndex={-1} className="mt-6 scroll-mt-28 font-display text-3xl font-semibold outline-none">You’re booked, {done.f.name.split(" ")[0]}</h2>
        <p className="mt-2 text-muted">{done.emailed ? <>We’ve sent a confirmation to <strong className="text-ink">{done.f.email}</strong>.</> : <>Save your reference below. A confirmation email couldn’t be sent right now.</>}</p>
        <dl className="mt-7 divide-y divide-line rounded-xl border border-line text-[15px]">
          {[["Reference", done.ref], ["Service", s.name], ["Clinician", done.doctor], ["Date", prettyDate(done.f.date)], ["Time", done.f.time]].map(([k, v]) => <div key={k} className="flex justify-between gap-4 px-4 py-3"><dt className="text-muted">{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}
        </dl>
        <h3 className="mt-8 font-display text-lg font-semibold">Before your visit</h3>
        <ul className="mt-3 space-y-2 text-[15px] text-muted">{["Add the visit to your calendar.", "Have a list of your current medicines and any questions ready.", "Check your camera and microphone, and find a quiet, private spot."].map((t) => <li key={t} className="flex gap-2.5"><Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-brand" strokeWidth={2.5} />{t}</li>)}</ul>
        <div className="mt-8 flex flex-wrap gap-3">
          <button onClick={() => download(done)} className="btn btn-primary"><Icon name="calendar" className="h-4 w-4" />Add to calendar</button>
          <Link href="/" className="btn btn-outline">Back to home</Link>
          <button onClick={reset} className="btn btn-outline">Book another visit</button>
        </div>
        <p className="mt-6 text-sm text-muted">Need to change something? {done.manageToken ? <Link href={`/manage/${done.manageToken}`} className="font-medium text-brand underline underline-offset-4">Reschedule or cancel this visit</Link> : <><Link href="/contact" className="font-medium text-brand underline underline-offset-4">Contact us</Link> and quote {done.ref}</>}.</p>
      </div>
    );
  }

  const radio = "peer sr-only";
  const card = "flex cursor-pointer items-center gap-3 rounded-lg border border-line bg-white px-4 py-3 text-[15px] transition-colors hover:border-brand/50 peer-checked:border-brand peer-checked:bg-sage-50 peer-focus-visible:ring-2 peer-focus-visible:ring-brand/40";
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <div>
        <ol className="mb-6 flex items-center gap-3" aria-label="Progress">
          {STEPS.map((s, i) => (
            <li key={s} aria-current={i === step ? "step" : undefined} className="flex flex-1 items-center gap-3 last:flex-none">
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-semibold ${i < step ? "bg-brand text-white" : i === step ? "bg-brand-900 text-white" : "bg-white text-muted ring-1 ring-line"}`}>{i < step ? <Icon name="check" className="h-4 w-4" strokeWidth={3} /> : i + 1}</span>
              <span className={`hidden text-sm font-medium sm:block ${i === step ? "text-ink" : "text-muted"}`}>{s}</span>
              {i < STEPS.length - 1 && <span className="h-px flex-1 bg-line" />}
            </li>
          ))}
        </ol>
        <div className="rounded-2xl border border-line bg-white p-6 shadow-card sm:p-8">
          <h2 ref={heading} tabIndex={-1} className="scroll-mt-28 font-display text-2xl font-semibold outline-none">{["Choose your visit", "Your details", "Review and confirm"][step]}</h2>
          {banner && <p role="alert" className="mt-4 flex gap-2 rounded-lg bg-red-50 px-4 py-3 text-sm text-danger"><Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />{banner}</p>}

          {step === 0 && (
            <div className="mt-6 space-y-7">
              <Field id="service" label="What do you need help with?" error={err("service")}>
                <select {...aria("service", err("service"))} className="input" value={f.service} onChange={(e) => set("service", e.target.value)} onBlur={blur("service")}>
                  <option value="" disabled>Choose a service</option>
                  {services.map((s) => <option key={s.slug} value={s.slug}>{s.name} · from ${s.price}</option>)}
                </select>
              </Field>
              <fieldset id="doctor" tabIndex={-1} aria-describedby={err("doctor") ? "doctor-error" : undefined} className="outline-none">
                <legend className="label">Clinician</legend>
                {!f.service ? <p className="text-sm text-muted">Choose a service to see the clinicians who offer it.</p> : (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {[{ name: ANY, role: "Seen sooner, matched for you" }, ...pool].map((d) => (
                      <label key={d.name}><input type="radio" name="doctor" className={radio} checked={f.doctor === d.name} onChange={() => set("doctor", d.name)} /><span className={card}><span className="flex-1"><span className="block font-medium">{d.name}</span><span className="block text-[13px] text-muted">{d.role}</span></span></span></label>
                    ))}
                  </div>
                )}
                <GroupError id="doctor" error={err("doctor")} />
              </fieldset>
              <fieldset id="date" tabIndex={-1} aria-describedby={err("date") ? "date-error" : undefined} className="outline-none">
                <legend className="label">Day</legend>
                <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
                  {days.map((d, i) => { const [a, b] = chipLabel(d, i); return (
                    <button type="button" key={d} aria-pressed={f.date === d} onClick={() => { set("date", d); setTouched((t) => ({ ...t, date: true })); }} className={`shrink-0 rounded-lg border px-3.5 py-2 text-center transition-colors ${f.date === d ? "border-brand bg-brand text-white" : "border-line bg-white hover:border-brand/50"}`}><span className="block text-xs opacity-80">{a}</span><span className="block text-[15px] font-semibold">{b}</span></button>
                  ); })}
                </div>
                <GroupError id="date" error={err("date")} />
              </fieldset>
              <fieldset id="time" tabIndex={-1} aria-describedby={err("time") ? "time-error" : undefined} className="outline-none">
                <legend className="label">Time</legend>
                {!f.date || !f.service ? <p className="text-sm text-muted">Choose a service and a day to see available times.</p>
                  : slots === null ? <div className="grid grid-cols-2 gap-2 sm:grid-cols-5" aria-label="Checking availability">{times.map((t) => <div key={t} className="h-11 animate-pulse rounded-lg bg-sage-100" />)}</div>
                  : <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">{times.map((t) => { const open = slots.includes(t); return <button type="button" key={t} disabled={!open} aria-pressed={f.time === t} onClick={() => { set("time", t); setTouched((x) => ({ ...x, time: true })); }} className={`rounded-lg border px-2 py-2.5 text-[15px] font-medium transition-colors ${f.time === t ? "border-brand bg-brand text-white" : open ? "border-line bg-white hover:border-brand/50" : "cursor-not-allowed border-line bg-sage-50 text-slate-400 line-through"}`}>{t}</button>; })}</div>}
                {slots && slots.length === 0 && <p className="mt-2 text-sm text-muted">Fully booked on this day. Try another day or clinician.</p>}
                <GroupError id="time" error={err("time")} />
              </fieldset>
            </div>
          )}

          {step === 1 && (
            <div className="mt-6 space-y-5">
              <Field id="name" label="Full name" error={err("name")}><input {...aria("name", err("name"))} className="input" autoComplete="name" value={f.name} onChange={(e) => set("name", e.target.value)} onBlur={blur("name")} /></Field>
              <div>
                <Field id="email" label="Email" error={err("email")} hint="We’ll send your confirmation here."><input {...aria("email", err("email"), true)} className="input" type="email" inputMode="email" autoComplete="email" value={f.email} onChange={(e) => set("email", e.target.value)} onBlur={blur("email")} /></Field>
                {sug && !err("email") && <p className="mt-1.5 text-[13px] text-muted">Did you mean <button type="button" className="font-medium text-brand underline" onClick={() => set("email", sug)}>{sug}</button>?</p>}
              </div>
              <Field id="phone" label="Phone number" optional error={err("phone")} hint="Only used if we need to reach you about your visit."><input {...aria("phone", err("phone"), true)} className="input" type="tel" inputMode="tel" autoComplete="tel" value={f.phone} onChange={(e) => set("phone", e.target.value)} onBlur={blur("phone")} placeholder="+1 415 555 0123" /></Field>
              <Field id="notes" label="Anything your clinician should know?" optional error={err("notes")} hint={`${f.notes.trim().length}/500`}><textarea {...aria("notes", err("notes"), true)} className="input min-h-[110px]" value={f.notes} onChange={(e) => set("notes", e.target.value)} onBlur={blur("notes")} placeholder="Symptoms, how long they’ve lasted, medicines you take" /></Field>
            </div>
          )}

          {step === 2 && (
            <div className="mt-6">
              <dl className="divide-y divide-line rounded-xl border border-line text-[15px]">
                {[["Service", svc?.name ?? ""], ["Clinician", f.doctor], ["Date", f.date ? prettyDate(f.date) : ""], ["Time", f.time], ["Name", f.name.trim()], ["Email", f.email.trim().toLowerCase()], ...(f.phone.trim() ? [["Phone", f.phone.trim()]] : [])].map(([k, v]) => <div key={k} className="flex justify-between gap-4 px-4 py-3"><dt className="text-muted">{k}</dt><dd className="break-all text-right font-medium">{v}</dd></div>)}
              </dl>
              <div className="mt-2 flex gap-4 text-sm"><button type="button" onClick={() => setStep(0)} className="font-medium text-brand underline underline-offset-4">Edit visit</button><button type="button" onClick={() => setStep(1)} className="font-medium text-brand underline underline-offset-4">Edit details</button></div>
              <div className="mt-6">
                <label className="flex cursor-pointer items-start gap-3 text-[15px]">
                  <input id="consent" type="checkbox" checked={f.consent} aria-invalid={err("consent") ? true : undefined} aria-describedby={err("consent") ? "consent-error" : undefined} onChange={(e) => { set("consent", e.target.checked); setTouched((t) => ({ ...t, consent: true })); }} className="mt-1 h-4 w-4 rounded border-slate-300 accent-[#0E5A4A]" />
                  <span>I agree to the <Link href="/terms" target="_blank" className="font-medium text-brand underline">terms</Link> and <Link href="/privacy" target="_blank" className="font-medium text-brand underline">privacy policy</Link>, and understand this is a demo.</span>
                </label>
                <GroupError id="consent" error={err("consent")} />
              </div>
            </div>
          )}

          <div className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-6">
            {step > 0 ? <button type="button" onClick={() => setStep(step - 1)} className="btn btn-outline"><Icon name="arrow-left" className="h-4 w-4" />Back</button> : <span />}
            {step < 2 ? <button type="button" onClick={next} className="btn btn-primary">Continue<Icon name="arrow-right" className="h-4 w-4" /></button>
              : <button type="button" onClick={submit} disabled={busy} className="btn btn-primary">{busy ? "Booking…" : "Confirm visit"}</button>}
          </div>
        </div>
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-2xl border border-line bg-white p-6">
          <h2 className="font-display text-lg font-semibold">Your visit</h2>
          <dl className="mt-4 space-y-3 text-[15px]">
            {[["Service", svc?.name], ["Clinician", f.service ? f.doctor : undefined], ["Date", f.date ? prettyDate(f.date) : undefined], ["Time", f.time || undefined]].map(([k, v]) => <div key={k} className="flex justify-between gap-4"><dt className="text-muted">{k}</dt><dd className={`text-right ${v ? "font-medium" : "text-slate-400"}`}>{v ?? "Not chosen yet"}</dd></div>)}
          </dl>
          <div className="mt-5 flex items-baseline justify-between border-t border-line pt-4"><span className="text-muted">Visit price</span><span className="font-display text-2xl font-semibold">{svc ? `$${svc.price}` : "–"}</span></div>
          <p className="mt-2 text-[13px] text-muted">No payment is taken on this demo site.</p>
        </div>
        <ul className="mt-5 space-y-3 px-1 text-sm text-muted">{[["shield-check", "Licensed, board-certified clinicians"], ["lock", "Private, encrypted video visits"], ["file-text", "Prescriptions and notes saved to your record"]].map(([i, t]) => <li key={t} className="flex items-center gap-2.5"><Icon name={i} className="h-4 w-4 text-brand" />{t}</li>)}</ul>
      </aside>
    </div>
  );
}
