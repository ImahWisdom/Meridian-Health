"use client";
import Link from "next/link";
import { useState } from "react";
import Icon from "./Icon";
import { services } from "@/lib/data";

export default function QuickStart() {
  const [slug, setSlug] = useState(services[0].slug);
  const s = services.find((x) => x.slug === slug)!;
  return (
    <div className="rounded-2xl border border-line bg-white p-6 shadow-card sm:p-7">
      <h2 className="font-display text-2xl font-semibold tracking-tight">Start a visit</h2>
      <p className="mt-1 text-[15px] text-muted">Choose what you need help with. You’ll pick a time next.</p>
      <fieldset className="mt-5">
        <legend className="sr-only">Reason for your visit</legend>
        <div className="grid gap-2">
          {services.map((x) => (
            <label key={x.slug} className="cursor-pointer">
              <input type="radio" name="reason" value={x.slug} checked={slug === x.slug} onChange={() => setSlug(x.slug)} className="peer sr-only" />
              <span className="flex items-center gap-3 rounded-lg border border-line px-3.5 py-3 transition-colors hover:border-brand/50 peer-checked:border-brand peer-checked:bg-sage-50 peer-focus-visible:ring-2 peer-focus-visible:ring-brand/40">
                <span className="grid h-8 w-8 place-items-center rounded-md bg-sage-100 text-brand"><Icon name={x.icon} className="h-4 w-4" /></span>
                <span className="flex-1 text-[15px] font-medium">{x.name}</span>
                <span className={`grid h-5 w-5 place-items-center rounded-full border ${slug === x.slug ? "border-brand bg-brand text-white" : "border-slate-300"}`}>{slug === x.slug && <Icon name="check" className="h-3 w-3" strokeWidth={3} />}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-line pt-5 text-sm">
        <div><dt className="text-muted">Typical wait</dt><dd className="mt-0.5 font-semibold">{s.wait}</dd></div>
        <div><dt className="text-muted">Visit price</dt><dd className="mt-0.5 font-semibold">From ${s.price}</dd></div>
      </dl>
      <Link href={`/book?service=${slug}`} className="btn btn-primary mt-6 w-full">Find a time <Icon name="arrow-right" className="h-4 w-4" /></Link>
    </div>
  );
}
