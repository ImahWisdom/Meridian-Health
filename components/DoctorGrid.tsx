"use client";
import Link from "next/link";
import { useState } from "react";
import Icon from "./Icon";
import { Avatar } from "./ui";
import { doctors, services } from "@/lib/data";

export default function DoctorGrid() {
  const [f, setF] = useState("all");
  const list = doctors.filter((d) => f === "all" || d.services.includes(f));
  const opts = [["all", "All clinicians"], ...services.map((s) => [s.slug, s.name])];
  return (
    <div>
      <div role="group" aria-label="Filter clinicians by service" className="flex flex-wrap gap-2">
        {opts.map(([k, l]) => <button key={k} aria-pressed={f === k} onClick={() => setF(k)} className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${f === k ? "border-brand bg-brand text-white" : "border-line bg-white text-muted hover:border-brand hover:text-brand"}`}>{l}</button>)}
      </div>
      <p aria-live="polite" className="mt-6 text-sm text-muted">Showing {list.length} {list.length === 1 ? "clinician" : "clinicians"}</p>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {list.map((d) => (
          <Link key={d.slug} href={`/doctors/${d.slug}`} className="flex gap-5 rounded-xl border border-line bg-white p-5 transition-colors hover:border-brand">
            <Avatar name={d.name} tone={d.tone} className="h-16 w-16 text-xl" />
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-xl font-semibold">{d.name}</h2>
              <p className="text-[15px] text-brand">{d.role}</p>
              <p className="mt-2 text-sm text-muted">{d.years} years in practice · {d.langs.join(", ")}</p>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-muted"><Icon name="star" className="h-3.5 w-3.5 text-amber-500" strokeWidth={0} />{d.rating} · {d.visits.toLocaleString("en-US")} visits</p>
              <ul className="mt-3 flex flex-wrap gap-1.5">{d.focus.slice(0, 3).map((x) => <li key={x} className="chip !py-0.5 !text-[13px]">{x}</li>)}</ul>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
