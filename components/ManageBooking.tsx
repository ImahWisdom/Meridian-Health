"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import Icon from "./Icon";
import { times } from "@/lib/data";
import { buildIcs, prettyDate } from "@/lib/ics";

type B = { ref: string; service: string; doctor: string; date: string; time: string; name: string; past: boolean };
type View = "details" | "reschedule" | "cancelled" | "moved";
const isoDay = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const label = (iso: string, i: number) => { const d = new Date(iso + "T00:00:00"); return [i === 0 ? "Today" : i === 1 ? "Tomorrow" : d.toLocaleDateString("en-GB", { weekday: "short" }), d.toLocaleDateString("en-GB", { day: "numeric", month: "short" })]; };

export default function ManageBooking({ token, booking }: { token: string; booking: B }) {
  const [view, setView] = useState<View>("details");
  const [cur, setCur] = useState({ date: booking.date, time: booking.time });
  const [date, setDate] = useState(""); const [time, setTime] = useState("");
  const [slots, setSlots] = useState<string[] | null>(null); const [nonce, setNonce] = useState(0);
  const [confirm, setConfirm] = useState(false); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const days = useMemo(() => Array.from({ length: 10 }, (_, i) => isoDay(i)), []);

  useEffect(() => {
    if (view !== "reschedule" || !date) { setSlots(null); return; }
    const ctl = new AbortController(); setSlots(null);
    fetch(`/api/slots?${new URLSearchParams({ date, doctor: booking.doctor })}`, { signal: ctl.signal }).then((r) => r.json())
      .then((d) => setSlots(d.slots ?? [])).catch((e) => { if (e.name !== "AbortError") { setSlots([]); setErr("We couldn’t check availability. Please try again."); } });
    return () => ctl.abort();
  }, [view, date, booking.doctor, nonce]);

  async function call(action: "cancel" | "reschedule", body?: object) {
    setBusy(true); setErr("");
    try {
      const res = await fetch(`/api/manage/${token}/${action}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
      return { res, data: await res.json().catch(() => ({})) };
    } catch { setErr("We couldn’t reach the server. Check your connection and try again."); return null; }
    finally { setBusy(false); }
  }
  async function cancel() {
    const r = await call("cancel"); setConfirm(false);
    if (!r) return;
    if (r.res.ok) setView("cancelled"); else setErr(r.data.error ?? "Something went wrong. Please try again.");
  }
  async function move() {
    if (!date || !time) { setErr("Choose a day and a time."); return; }
    const r = await call("reschedule", { date, time });
    if (!r) return;
    if (r.res.ok) { setCur({ date, time }); setView("moved"); return; }
    setErr(r.data.error ?? "Something went wrong. Please try again.");
    if (r.res.status === 409) { setTime(""); setNonce((n) => n + 1); }
  }
  function download() {
    const blob = new Blob([buildIcs({ ref: booking.ref, doctor: booking.doctor, date: cur.date, time: cur.time }, 1)], { type: "text/calendar" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "meridian-visit.ics"; a.click(); URL.revokeObjectURL(a.href);
  }

  const Details = ({ d, t }: { d: string; t: string }) => (
    <dl className="divide-y divide-line rounded-xl border border-line text-[15px]">
      {[["Reference", booking.ref], ["Service", booking.service], ["Clinician", booking.doctor], ["Date", prettyDate(d)], ["Time", t]].map(([k, v]) => <div key={k} className="flex justify-between gap-4 px-4 py-3"><dt className="text-muted">{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}
    </dl>
  );
  const Err = () => err ? <p role="alert" className="mt-4 flex gap-2 rounded-lg bg-red-50 px-4 py-3 text-sm text-danger"><Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />{err}</p> : null;
  const shell = "mx-auto max-w-2xl rounded-2xl border border-line bg-white p-7 shadow-card sm:p-9";

  if (view === "cancelled") return (
    <div className={shell}>
      <span className="grid h-12 w-12 place-items-center rounded-full bg-sage-100 text-brand"><Icon name="check" strokeWidth={2.5} /></span>
      <h2 className="mt-5 font-display text-2xl font-semibold">Your visit has been cancelled</h2>
      <p className="mt-2 text-muted">We’ve emailed you a confirmation. You’re welcome to book again whenever you’re ready.</p>
      <div className="mt-6 flex flex-wrap gap-3"><Link href="/book" className="btn btn-primary">Book a new visit</Link><Link href="/" className="btn btn-outline">Back to home</Link></div>
    </div>
  );
  if (view === "moved") return (
    <div className={shell}>
      <span className="grid h-12 w-12 place-items-center rounded-full bg-brand text-white"><Icon name="check" strokeWidth={2.5} /></span>
      <h2 className="mt-5 font-display text-2xl font-semibold">Your visit has moved</h2>
      <p className="mt-2 text-muted">We’ve emailed you the new time with an updated calendar invite.</p>
      <div className="mt-6"><Details d={cur.date} t={cur.time} /></div>
      <div className="mt-6 flex flex-wrap gap-3"><button onClick={download} className="btn btn-primary"><Icon name="calendar" className="h-4 w-4" />Add to calendar</button><button onClick={() => { setView("details"); setDate(""); setTime(""); setErr(""); }} className="btn btn-outline">Make another change</button><Link href="/" className="btn btn-outline">Back to home</Link></div>
    </div>
  );

  return (
    <div className={shell}>
      <h2 className="font-display text-2xl font-semibold">Hi {booking.name.split(" ")[0]}, here’s your visit</h2>
      <div className="mt-6"><Details d={cur.date} t={cur.time} /></div>
      {booking.past ? (
        <p className="mt-6 rounded-lg bg-sage-50 p-4 text-sm text-muted">This visit has already taken place, so it can’t be changed. <Link href="/book" className="font-medium text-brand underline">Book a new one</Link>.</p>
      ) : view === "details" ? (
        <>
          <Err />
          <div className="mt-6 flex flex-wrap gap-3"><button onClick={() => { setView("reschedule"); setErr(""); }} className="btn btn-primary"><Icon name="calendar" className="h-4 w-4" />Reschedule</button><button onClick={() => { setConfirm(true); setErr(""); }} className="btn btn-outline !border-danger/40 !text-danger hover:!bg-red-50">Cancel visit</button></div>
          <p className="mt-5 text-sm text-muted">Rescheduling keeps you with {booking.doctor}. To see a different clinician, cancel and <Link href="/book" className="font-medium text-brand underline">book a new visit</Link>.</p>
        </>
      ) : (
        <div className="mt-8 border-t border-line pt-6">
          <h3 className="font-display text-lg font-semibold">Choose a new time</h3>
          <fieldset className="mt-4"><legend className="label">Day</legend>
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">{days.map((d, i) => { const [a, b] = label(d, i); return <button type="button" key={d} aria-pressed={date === d} onClick={() => { setDate(d); setTime(""); setErr(""); }} className={`shrink-0 rounded-lg border px-3.5 py-2 text-center transition-colors ${date === d ? "border-brand bg-brand text-white" : "border-line bg-white hover:border-brand/50"}`}><span className="block text-xs opacity-80">{a}</span><span className="block text-[15px] font-semibold">{b}</span></button>; })}</div>
          </fieldset>
          <fieldset className="mt-5"><legend className="label">Time</legend>
            {!date ? <p className="text-sm text-muted">Choose a day to see available times.</p>
              : slots === null ? <div className="grid grid-cols-2 gap-2 sm:grid-cols-5" aria-label="Checking availability">{times.map((t) => <div key={t} className="h-11 animate-pulse rounded-lg bg-sage-100" />)}</div>
              : <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">{times.map((t) => { const current = date === cur.date && t === cur.time; const open = slots.includes(t); return <button type="button" key={t} disabled={!open} aria-pressed={time === t} onClick={() => { setTime(t); setErr(""); }} className={`rounded-lg border px-2 py-2.5 text-[15px] font-medium transition-colors ${time === t ? "border-brand bg-brand text-white" : open ? "border-line bg-white hover:border-brand/50" : "cursor-not-allowed border-line bg-sage-50 text-slate-400 line-through"}`}>{current ? "Current" : t}</button>; })}</div>}
            {slots && slots.length === 0 && <p className="mt-2 text-sm text-muted">No times left that day. Try another day.</p>}
          </fieldset>
          <Err />
          <div className="mt-6 flex flex-wrap gap-3"><button onClick={move} disabled={busy || !date || !time} className="btn btn-primary">{busy ? "Moving…" : "Confirm new time"}</button><button onClick={() => { setView("details"); setErr(""); }} disabled={busy} className="btn btn-outline">Back</button></div>
        </div>
      )}
      {confirm && (
        <div className="fixed inset-0 z-50 grid place-items-center p-4">
          <div className="absolute inset-0 bg-slate-900/50" onClick={() => !busy && setConfirm(false)} />
          <div role="alertdialog" aria-modal="true" aria-labelledby="cancel-title" className="relative w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">
            <h2 id="cancel-title" className="font-display text-lg font-semibold">Cancel this visit?</h2>
            <p className="mt-2 text-sm text-muted">Your visit on {prettyDate(cur.date)} at {cur.time} will be cancelled and the time released. You can book again at any time.</p>
            <div className="mt-6 flex justify-end gap-3"><button autoFocus onClick={() => setConfirm(false)} disabled={busy} className="btn btn-outline !py-2">Keep visit</button><button onClick={cancel} disabled={busy} className="btn !bg-danger !py-2 text-white hover:!bg-red-700">{busy ? "Cancelling…" : "Cancel visit"}</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
