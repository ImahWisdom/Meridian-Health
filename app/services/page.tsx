import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/Icon";
import { CtaBand, EmergencyNote, PageHeader } from "@/components/ui";
import { doctorsFor, services } from "@/lib/data";

export const metadata: Metadata = { title: "Services", description: "Online primary care, mental wellness, skin care, women’s health and long-term condition support, with prices and typical waits for each.", alternates: { canonical: "/services" } };

export default function Services() {
  return (
    <>
      <PageHeader title="Care for everyday health, and for conditions that need ongoing attention" body="Every service is delivered by video by licensed specialists. See what each one covers, what it costs and how quickly you can be seen." />
      <section className="container-x py-14 lg:py-20">
        <ul className="divide-y divide-line border-y border-line">
          {services.map((s) => (
            <li key={s.slug} className="grid gap-6 py-9 lg:grid-cols-[1fr_1.5fr_auto] lg:gap-12">
              <div className="flex items-start gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-sage-100 text-brand"><Icon name={s.icon} className="h-6 w-6" /></span>
                <div>
                  <h2 className="font-display text-2xl font-semibold"><Link href={`/services/${s.slug}`} className="hover:text-brand">{s.name}</Link></h2>
                  <p className="mt-1 text-[15px] text-muted">From ${s.price} · {s.wait}</p>
                  <p className="mt-1 text-sm text-muted">{doctorsFor(s.slug).length} clinicians</p>
                </div>
              </div>
              <div>
                <p className="leading-relaxed text-muted">{s.overview}</p>
                <ul className="mt-4 flex flex-wrap gap-2">{s.conditions.slice(0, 4).map((c) => <li key={c} className="chip">{c}</li>)}</ul>
              </div>
              <div className="flex items-start gap-3 lg:flex-col lg:items-stretch">
                <Link href={`/book?service=${s.slug}`} className="btn btn-primary">Book a visit</Link>
                <Link href={`/services/${s.slug}`} className="btn btn-outline">Learn more</Link>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-12"><EmergencyNote><strong>Not for emergencies.</strong> If you think you or someone else is having a medical emergency, call your local emergency number right away rather than booking a visit.</EmergencyNote></div>
      </section>
      <CtaBand title="Not sure which service you need?" body="Start with primary care. Your doctor will assess you and refer you on if a specialist is the better fit." />
    </>
  );
}
