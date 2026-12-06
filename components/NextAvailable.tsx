"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

type Day = { date: string; label: string; slots: string[] };

export default function NextAvailable({ slug, name, service }: { slug: string; name: string; service: string }) {
  const [days, setDays] = useState<Day[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const ctl = new AbortController();
    const list = [0, 1, 2].map((i) => { const d = new Date(); d.setDate(d.getDate() + i); return { date: d.toISOString().slice(0, 10), label: i === 0 ? "Today" : i === 1 ? "Tomorrow" : d.toLocaleDateString("en-GB", { weekday: "long" }) }; });
    Promise.all(list.map((d) => fetch(`/api/slots?date=${d.date}&doctor=${encodeURIComponent(name)}`, { signal: ctl.signal }).then((r) => r.json()).then((j) => ({ ...d, slots: (j.slots ?? []) as string[] }))))
      .then(setDays).catch((e) => { if (e.name !== "AbortError") setFailed(true); });
    return () => ctl.abort();
  }, [name]);

  if (failed) return <p className="text-sm text-muted">We couldn’t load availability right now. You can still book and see all times.</p>;
  if (!days) return <div className="animate-pulse space-y-3" aria-label="Checking availability"><div className="h-4 w-20 rounded bg-sage-100" /><div className="h-8 w-full rounded bg-sage-100" /></div>;
  const open = days.filter((d) => d.slots.length);
  if (!open.length) return <p className="text-sm text-muted">No openings in the next three days. Check the booking page for later dates.</p>;
  return (
    <div className="space-y-4">
      {open.map((d) => (
        <div key={d.date}>
          <p className="mb-2 text-sm font-medium">{d.label}</p>
          <div className="flex flex-wrap gap-2">
            {d.slots.map((t) => <Link key={t} href={`/book?service=${service}&doctor=${slug}&date=${d.date}&time=${encodeURIComponent(t)}`} className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium transition-colors hover:border-brand hover:bg-sage-50 hover:text-brand">{t}</Link>)}
          </div>
        </div>
      ))}
    </div>
  );
}
