import type { Metadata } from "next";
import Link from "next/link";
import Faq from "@/components/Faq";
import Icon from "@/components/Icon";
import { CtaBand, Heading, PageHeader } from "@/components/ui";
import { faqGroups, plans, services } from "@/lib/data";

export const metadata: Metadata = { title: "Pricing", description: "Simple pricing for video visits: pay per visit from $29, or save with a Plus or Family membership. No hidden fees.", alternates: { canonical: "/pricing" } };
const included = ["A video visit with a licensed clinician", "Prescriptions sent to your pharmacy", "Lab and imaging orders when needed", "A written visit summary in your record", "7 days of follow-up messaging", "A calendar invite and email confirmation"];

export default function Pricing() {
  return (
    <>
      <PageHeader title="Straightforward pricing, shown before you book" body="Pay per visit, or add a membership if you use care regularly. There are no hidden fees, and you always see the price first." />
      <section className="container-x py-14 lg:py-20">
        <div className="grid gap-5 lg:grid-cols-3">
          {plans.map((p) => (
            <div key={p.name} className={`flex flex-col rounded-2xl border p-7 ${p.featured ? "border-brand bg-brand-900 text-white shadow-card" : "border-line bg-white"}`}>
              <div className="flex items-center justify-between"><h2 className="font-display text-xl font-semibold">{p.name}</h2>{p.featured && <span className="rounded-full bg-lime px-2.5 py-0.5 text-xs font-semibold text-brand-900">Most popular</span>}</div>
              <p className={`mt-2 text-[15px] ${p.featured ? "text-white/75" : "text-muted"}`}>{p.desc}</p>
              <p className="mt-6"><span className="font-display text-5xl font-semibold">{p.price}</span> <span className={p.featured ? "text-white/70" : "text-muted"}>{p.unit}</span></p>
              <ul className="mt-6 flex-1 space-y-3 text-[15px]">{p.features.map((f) => <li key={f} className="flex gap-2.5"><Icon name="check" className={`mt-0.5 h-4 w-4 shrink-0 ${p.featured ? "text-lime" : "text-brand"}`} strokeWidth={2.5} />{f}</li>)}</ul>
              <Link href="/book" className={`btn mt-8 ${p.featured ? "btn-lime" : "btn-outline"}`}>Get started</Link>
            </div>
          ))}
        </div>
        <p className="mt-4 text-[13px] text-muted">Prices are illustrative. Memberships are shown for demonstration and aren’t billed on this site.</p>
      </section>

      <section className="border-y border-line bg-sage-50 py-16 lg:py-20">
        <div className="container-x grid gap-12 lg:grid-cols-[.8fr_1.2fr] lg:gap-16">
          <div>
            <Heading title="What every visit includes" />
            <ul className="mt-8 space-y-3">{included.map((i) => <li key={i} className="flex gap-3"><span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand text-white"><Icon name="check" className="h-3 w-3" strokeWidth={3} /></span>{i}</li>)}</ul>
          </div>
          <div className="overflow-x-auto rounded-xl border border-line bg-white">
            <table className="w-full min-w-[30rem] text-left text-[15px]">
              <caption className="sr-only">Visit prices by service</caption>
              <thead><tr className="border-b border-line bg-sage-100 text-sm"><th scope="col" className="p-4 font-semibold">Service</th><th scope="col" className="p-4 font-semibold">Typical wait</th><th scope="col" className="p-4 font-semibold">Pay per visit</th><th scope="col" className="p-4 font-semibold">With Plus</th></tr></thead>
              <tbody>{services.map((s) => <tr key={s.slug} className="border-b border-line last:border-0"><th scope="row" className="p-4 font-medium"><Link href={`/services/${s.slug}`} className="hover:text-brand">{s.name}</Link></th><td className="p-4 text-muted">{s.wait}</td><td className="p-4 font-medium">${s.price}</td><td className="p-4 font-medium text-brand">${Math.max(15, s.price - 14)}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="container-x grid gap-12 py-16 lg:grid-cols-[.8fr_1.2fr] lg:gap-20 lg:py-24">
        <Heading title="Pricing questions" body="Insurance, receipts and what happens if you need to change your plan." />
        <Faq items={faqGroups.find((g) => g.id === "pricing")!.items} />
      </section>
      <CtaBand title="Ready to see a doctor?" body="You’ll see the price for your visit before you confirm anything." />
    </>
  );
}
