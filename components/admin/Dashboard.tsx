"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import Icon from "@/components/Icon";
import { doctors, services } from "@/lib/data";
import { prettyDate } from "@/lib/ics";

export type Row = { id: string; ref: string; service: string; doctor: string; date: string; time: string; name: string; email: string; phone: string; notes: string; createdAt: string };
type Tab = "upcoming" | "today" | "past" | "all";
const PAGE = 8;
const mins = (t: string) => { const [h, m] = t.split(/[: ]/); return ((Number(h) % 12) + (t.endsWith("PM") ? 12 : 0)) * 60 + Number(m); };
const order = (r: Row) => r.date + String(mins(r.time)).padStart(4, "0");
const svc = (s: string) => services.find((x) => x.slug === s)?.name ?? s;
const ini = (n: string) => n.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
const addDays = (iso: string, n: number) => new Date(new Date(iso + "T00:00:00Z").getTime() + n * 864e5).toISOString().slice(0, 10);
const short = (iso: string) => new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
const dayLabel = (d: string, today: string) => (d === today ? "Today" : d === addDays(today, 1) ? "Tomorrow" : short(d));
const cell = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`; // prefix risky cells so spreadsheets don't run them as formulas

function exportCsv(rows: Row[]) {
  const head = ["Reference", "Date", "Time", "Patient", "Email", "Phone", "Service", "Clinician", "Notes", "Booked at"];
  const lines = [head.map(cell).join(","), ...rows.map((r) => [r.ref, r.date, r.time, r.name, r.email, r.phone, svc(r.service), r.doctor, r.notes, r.createdAt].map(cell).join(","))];
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/csv;charset=utf-8" }));
  a.download = `bookings-${new Date().toISOString().slice(0, 10)}.csv`; a.click(); URL.revokeObjectURL(a.href);
}

export default function Dashboard({ rows, today }: { rows: Row[]; today: string }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("upcoming");
  const [q, setQ] = useState(""); const [doc, setDoc] = useState(""); const [page, setPage] = useState(0);
  const [sel, setSel] = useState<Row | null>(null); const [confirm, setConfirm] = useState<Row | null>(null);
  const [busy, setBusy] = useState(false); const [toast, setToast] = useState(""); const [now, setNow] = useState(0);

  useEffect(() => setNow(Date.now()), [rows]);
  useEffect(() => { const id = setInterval(() => router.refresh(), 30000); return () => clearInterval(id); }, [router]);
  useEffect(() => { if (!toast) return; const id = setTimeout(() => setToast(""), 4500); return () => clearTimeout(id); }, [toast]);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { setConfirm(null); setSel(null); } };
    window.addEventListener("keydown", esc); return () => window.removeEventListener("keydown", esc);
  }, []);

  const sorted = useMemo(() => [...rows].sort((a, b) => order(a).localeCompare(order(b))), [rows]);
  const counts = { upcoming: sorted.filter((r) => r.date >= today).length, today: sorted.filter((r) => r.date === today).length, past: sorted.filter((r) => r.date < today).length, all: sorted.length };
  const filtered = useMemo(() => {
    const list = sorted.filter((r) => (tab === "all" ? true : tab === "today" ? r.date === today : tab === "upcoming" ? r.date >= today : r.date < today))
      .filter((r) => !doc || r.doctor === doc)
      .filter((r) => `${r.name} ${r.email} ${r.ref} ${r.doctor} ${svc(r.service)}`.toLowerCase().includes(q.trim().toLowerCase()));
    return tab === "past" ? list.reverse() : list;
  }, [sorted, tab, doc, q, today]);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const view = filtered.slice(page * PAGE, page * PAGE + PAGE);
  const weekEnd = addDays(today, 6);
  const week = sorted.filter((r) => r.date >= today && r.date <= weekEnd);
  const fresh = now ? rows.filter((r) => now - Date.parse(r.createdAt) < 864e5).length : 0;
  const todays = sorted.filter((r) => r.date === today);
  const load = doctors.map((d) => ({ name: d.name, n: week.filter((r) => r.doctor === d.name).length })).filter((d) => d.n).sort((a, b) => b.n - a.n);
  const maxLoad = Math.max(1, ...load.map((l) => l.n));
  const stats = [["Today", todays.length, "visits scheduled"], ["Next 7 days", week.length, "visits scheduled"], ["New", fresh, "booked in the last 24 hours"], ["All time", rows.length, "bookings on record"]] as const;
  const tabs: [Tab, string][] = [["upcoming", "Upcoming"], ["today", "Today"], ["past", "Past"], ["all", "All"]];

  async function cancel(r: Row) {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/bookings/${r.id}`, { method: "DELETE" });
      if (res.ok) { setToast(`Cancelled ${r.name}’s visit. The slot is free again.`); setConfirm(null); setSel(null); router.refresh(); }
      else setToast("Could not cancel that booking. Please try again.");
    } catch { setToast("Could not reach the server. Please try again."); }
    setBusy(false);
  }
  async function signOut() { await fetch("/api/admin/logout", { method: "POST" }); router.push("/admin/login"); router.refresh(); }

  const status = (r: Row) => r.date === today ? ["Today", "bg-amber-50 text-amber-800 ring-amber-200"] : r.date > today ? ["Upcoming", "bg-emerald-50 text-emerald-800 ring-emerald-200"] : ["Completed", "bg-slate-100 text-slate-600 ring-slate-200"];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-5">
          <div className="flex items-center gap-2.5"><span className="grid h-7 w-7 place-items-center rounded-md bg-brand text-white"><Icon name="plus" className="h-4 w-4" strokeWidth={2.5} /></span><span className="font-display text-[17px] font-bold">Meridian</span><span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600">Admin</span></div>
          <div className="flex items-center gap-1 text-sm">
            <Link href="/" target="_blank" className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-slate-600 hover:bg-slate-100">View site<Icon name="external" className="h-3.5 w-3.5" /></Link>
            <button onClick={signOut} className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-slate-600 hover:bg-slate-100"><Icon name="log-out" className="h-4 w-4" />Sign out</button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><h1 className="font-display text-2xl font-semibold">Bookings</h1><p className="mt-1 text-sm text-slate-500">{now ? `Updated ${new Date(now).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}. Refreshes every 30 seconds.` : "Loading…"}</p></div>
          <div className="flex gap-2">
            <button onClick={() => router.refresh()} className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium hover:bg-slate-50"><Icon name="refresh" className="h-4 w-4" />Refresh</button>
            <button onClick={() => exportCsv(filtered)} disabled={!filtered.length} className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium hover:bg-slate-50 disabled:opacity-50"><Icon name="download" className="h-4 w-4" />Export CSV</button>
          </div>
        </div>

        <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map(([l, n, c]) => <div key={l} className="rounded-xl border border-slate-200 bg-white p-5"><dt className="text-[13px] font-medium text-slate-500">{l}</dt><dd className="mt-1 text-3xl font-semibold tabular-nums">{l === "New" && !now ? "–" : n}</dd><p className="mt-0.5 text-xs text-slate-500">{c}</p></div>)}
        </dl>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
          <section className="min-w-0 rounded-xl border border-slate-200 bg-white">
            <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 p-3">
              <div role="tablist" className="flex rounded-lg bg-slate-100 p-0.5">
                {tabs.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => { setTab(k); setPage(0); }} className={`rounded-md px-3 py-1.5 text-sm font-medium ${tab === k ? "bg-white shadow-sm" : "text-slate-600 hover:text-slate-900"}`}>{l} <span className="ml-0.5 text-xs text-slate-400">{counts[k]}</span></button>)}
              </div>
              <div className="relative min-w-[12rem] flex-1"><Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} placeholder="Search patient, email, reference…" aria-label="Search bookings" className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" /></div>
              <select value={doc} onChange={(e) => { setDoc(e.target.value); setPage(0); }} aria-label="Filter by clinician" className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand focus:outline-none"><option value="">All clinicians</option>{doctors.map((d) => <option key={d.slug}>{d.name}</option>)}</select>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[44rem] text-left text-sm">
                <thead><tr className="border-b border-slate-200 text-xs text-slate-500">{["Patient", "Service", "Clinician", "When", "Status"].map((h) => <th key={h} scope="col" className="px-4 py-3 font-medium">{h}</th>)}</tr></thead>
                <tbody>
                  {view.map((r) => { const [s, cls] = status(r); return (
                    <tr key={r.id} tabIndex={0} onClick={() => setSel(r)} onKeyDown={(e) => e.key === "Enter" && setSel(r)} className="cursor-pointer border-b border-slate-100 last:border-0 hover:bg-slate-50 focus-visible:bg-slate-50">
                      <td className="px-4 py-3"><div className="flex items-center gap-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-sage-100 text-xs font-semibold text-brand">{ini(r.name)}</span><div className="min-w-0"><p className="truncate font-medium">{r.name}</p><p className="truncate text-xs text-slate-500">{r.email}</p></div></div></td>
                      <td className="px-4 py-3">{svc(r.service)}</td>
                      <td className="px-4 py-3 text-slate-600">{r.doctor}</td>
                      <td className="whitespace-nowrap px-4 py-3"><p className="font-medium">{dayLabel(r.date, today)}</p><p className="text-xs text-slate-500">{r.time}</p></td>
                      <td className="px-4 py-3"><span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${cls}`}>{s}</span></td>
                    </tr>
                  ); })}
                  {!view.length && <tr><td colSpan={5} className="px-4 py-16 text-center text-slate-500"><Icon name="calendar" className="mx-auto mb-3 h-8 w-8 text-slate-300" />No bookings match these filters.</td></tr>}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-sm text-slate-500">
              <span>{filtered.length ? `${page * PAGE + 1}–${Math.min(filtered.length, page * PAGE + PAGE)} of ${filtered.length}` : "0 results"}</span>
              <div className="flex gap-2"><button onClick={() => setPage(page - 1)} disabled={page === 0} className="rounded-md border border-slate-300 px-3 py-1 hover:bg-slate-50 disabled:opacity-40">Previous</button><button onClick={() => setPage(page + 1)} disabled={page >= pages - 1} className="rounded-md border border-slate-300 px-3 py-1 hover:bg-slate-50 disabled:opacity-40">Next</button></div>
            </div>
          </section>

          <div className="space-y-6">
            <section className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="text-sm font-semibold">Today’s schedule</h2>
              {todays.length ? <ul className="mt-4 space-y-3">{todays.map((r) => <li key={r.id}><button onClick={() => setSel(r)} className="flex w-full gap-3 text-left"><span className="w-16 shrink-0 text-sm font-medium tabular-nums">{r.time}</span><span className="min-w-0"><span className="block truncate text-sm font-medium">{r.name}</span><span className="block truncate text-xs text-slate-500">{r.doctor}</span></span></button></li>)}</ul> : <p className="mt-3 text-sm text-slate-500">No visits scheduled today.</p>}
            </section>
            <section className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="text-sm font-semibold">Clinician load, next 7 days</h2>
              {load.length ? <ul className="mt-4 space-y-3">{load.map((l) => <li key={l.name}><div className="flex justify-between text-xs"><span className="truncate">{l.name}</span><span className="tabular-nums text-slate-500">{l.n}</span></div><div className="mt-1 h-1.5 rounded-full bg-slate-100"><div className="h-full rounded-full bg-brand" style={{ width: `${(l.n / maxLoad) * 100}%` }} /></div></li>)}</ul> : <p className="mt-3 text-sm text-slate-500">No upcoming visits this week.</p>}
            </section>
          </div>
        </div>
      </main>

      {sel && (
        <div className="fixed inset-0 z-40 flex justify-end">
          <button aria-label="Close details" onClick={() => setSel(null)} className="absolute inset-0 bg-slate-900/40" />
          <aside role="dialog" aria-modal="true" aria-label="Booking details" className="relative flex h-full w-full max-w-md flex-col overflow-y-auto bg-white shadow-xl">
            <div className="flex items-start justify-between border-b border-slate-200 p-6"><div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-full bg-sage-100 font-semibold text-brand">{ini(sel.name)}</span><div><h2 className="font-display text-lg font-semibold">{sel.name}</h2><p className="font-mono text-xs text-slate-500">{sel.ref}</p></div></div><button onClick={() => setSel(null)} aria-label="Close" className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100"><Icon name="x" /></button></div>
            <dl className="divide-y divide-slate-100 px-6 text-sm">
              {[["Service", svc(sel.service)], ["Clinician", sel.doctor], ["Date", prettyDate(sel.date)], ["Time", sel.time], ["Booked", new Date(sel.createdAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })]].map(([k, v]) => <div key={k} className="flex justify-between gap-4 py-3"><dt className="text-slate-500">{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}
              <div className="flex justify-between gap-4 py-3"><dt className="text-slate-500">Email</dt><dd><a href={`mailto:${sel.email}`} className="font-medium text-brand underline">{sel.email}</a></dd></div>
              <div className="flex justify-between gap-4 py-3"><dt className="text-slate-500">Phone</dt><dd>{sel.phone ? <a href={`tel:${sel.phone.replace(/[^\d+]/g, "")}`} className="font-medium text-brand underline">{sel.phone}</a> : <span className="text-slate-400">Not provided</span>}</dd></div>
            </dl>
            <div className="px-6 py-4"><h3 className="text-sm font-semibold">Patient notes</h3><p className="mt-2 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm text-slate-700">{sel.notes || "No notes provided."}</p></div>
            <div className="mt-auto flex gap-3 border-t border-slate-200 p-6"><a href={`mailto:${sel.email}?subject=${encodeURIComponent(`Your Meridian visit ${sel.ref}`)}`} className="flex-1 rounded-lg border border-slate-300 px-4 py-2.5 text-center text-sm font-medium hover:bg-slate-50">Email patient</a><button onClick={() => setConfirm(sel)} className="flex-1 rounded-lg bg-danger px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700">Cancel booking</button></div>
          </aside>
        </div>
      )}

      {confirm && (
        <div className="fixed inset-0 z-50 grid place-items-center p-4">
          <div className="absolute inset-0 bg-slate-900/50" onClick={() => !busy && setConfirm(null)} />
          <div role="alertdialog" aria-modal="true" aria-labelledby="cancel-title" className="relative w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">
            <h2 id="cancel-title" className="font-display text-lg font-semibold">Cancel this booking?</h2>
            <p className="mt-2 text-sm text-slate-600">{confirm.name}’s visit on {dayLabel(confirm.date, today)} at {confirm.time} will be removed and the patient will be emailed. This can’t be undone.</p>
            <div className="mt-6 flex justify-end gap-3"><button autoFocus onClick={() => setConfirm(null)} disabled={busy} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50">Keep booking</button><button onClick={() => cancel(confirm)} disabled={busy} className="rounded-lg bg-danger px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60">{busy ? "Cancelling…" : "Cancel booking"}</button></div>
          </div>
        </div>
      )}
      {toast && <div role="status" className="fixed bottom-5 right-5 z-50 max-w-sm rounded-lg bg-slate-900 px-4 py-3 text-sm text-white shadow-lg">{toast}</div>}
    </div>
  );
}
