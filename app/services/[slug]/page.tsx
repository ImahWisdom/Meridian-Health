import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Faq, { faqJsonLd } from "@/components/Faq";
import Icon from "@/components/Icon";
import { Avatar, Breadcrumb, CtaBand, EmergencyNote } from "@/components/ui";
import { doctorsFor, services } from "@/lib/data";

type P = { params: { slug: string } };
export const generateStaticParams = () => services.map((s) => ({ slug: s.slug }));
export const dynamicParams = false; // unknown slugs return a real 404
export function generateMetadata({ params }: P): Metadata {
  const s = services.find((x) => x.slug === params.slug);
  return s ? { title: `${s.name} online`, description: `${s.short} Visits from $${s.price}, typically ${s.wait.toLowerCase()}.`, alternates: { canonical: `/services/${s.slug}` } } : {};
}

export default function Service({ params }: P) {
  const s = services.find((x) => x.slug === params.slug);
  if (!s) notFound();
  const team = doctorsFor(s.slug);
  const others = services.filter((x) => x.slug !== s.slug).slice(0, 3);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(s.faqs)) }} />
      <header className="border-b border-line bg-sage-50">
        <div className="container-x py-12 lg:py-16">
          <Breadcrumb items={[["Home", "/"], ["Services", "/services"], [s.name]]} />
          <div className="mt-6 flex items-start gap-5">
            <span className="hidden h-14 w-14 shrink-0 place-items-center rounded-xl bg-white text-brand ring-1 ring-line sm:grid"><Icon name={s.icon} className="h-7 w-7" /></span>
            <div>
              <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">{s.name}</h1>
              <p className="mt-3 max-w-2xl text-lg text-muted">{s.short}</p>
              <p className="mt-5 flex flex-wrap gap-2"><span className="chip"><Icon name="clock" className="mr-1.5 h-4 w-4" />{s.wait}</span><span className="chip">From ${s.price} per visit</span><span className="chip">{team.length} clinicians</span></p>
            </div>
          </div>
        </div>
      </header>

      <div className="container-x grid gap-12 py-14 lg:grid-cols-[1fr_340px] lg:gap-16 lg:py-20">
        <article className="space-y-14">
          <section><h2 className="font-display text-2xl font-semibold">Overview</h2><p className="mt-3 text-lg leading-relaxed text-muted">{s.overview}</p></section>
          <section>
            <h2 className="font-display text-2xl font-semibold">What we can help with</h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">{s.conditions.map((c) => <li key={c} className="flex items-center gap-3 rounded-lg border border-line px-4 py-3"><Icon name="check" className="h-4 w-4 text-brand" strokeWidth={2.5} />{c}</li>)}</ul>
          </section>
          <section>
            <h2 className="font-display text-2xl font-semibold">What to expect</h2>
            <ol className="mt-5 space-y-4">{s.expect.map((e, i) => <li key={e} className="flex gap-4"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand text-sm font-semibold text-white">{i + 1}</span><p className="pt-1 leading-relaxed">{e}</p></li>)}</ol>
          </section>
          <section><h2 className="mb-5 font-display text-2xl font-semibold">When this isn’t the right service</h2><EmergencyNote>{s.notFor}</EmergencyNote></section>
          <section><h2 className="mb-5 font-display text-2xl font-semibold">Common questions</h2><Faq items={s.faqs} /></section>
        </article>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-line bg-white p-6 shadow-card">
            <p className="text-sm text-muted">Visit price</p>
            <p className="font-display text-4xl font-semibold">${s.price}</p>
            <p className="mt-1 text-sm text-muted">Typical wait: {s.wait.toLowerCase()}</p>
            <Link href={`/book?service=${s.slug}`} className="btn btn-primary mt-5 w-full">Book {s.name.toLowerCase()}</Link>
            <p className="mt-3 text-center text-[13px] text-muted">Prescriptions and follow-up messaging included</p>
          </div>
          <div className="rounded-2xl border border-line p-6">
            <h2 className="font-display text-lg font-semibold">Clinicians who offer this</h2>
            <ul className="mt-4 space-y-4">{team.map((d) => <li key={d.slug}><Link href={`/doctors/${d.slug}`} className="flex items-center gap-3 hover:text-brand"><Avatar name={d.name} tone={d.tone} className="h-11 w-11 text-sm" /><span><span className="block font-medium">{d.name}</span><span className="block text-sm text-muted">{d.role}</span></span></Link></li>)}</ul>
          </div>
        </aside>
      </div>

      <section className="border-t border-line bg-sage-50 py-14">
        <div className="container-x">
          <h2 className="font-display text-2xl font-semibold">Other services</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">{others.map((o) => <Link key={o.slug} href={`/services/${o.slug}`} className="flex items-center gap-3 rounded-xl border border-line bg-white p-4 transition-colors hover:border-brand"><span className="grid h-10 w-10 place-items-center rounded-lg bg-sage-100 text-brand"><Icon name={o.icon} className="h-5 w-5" /></span><span className="font-medium">{o.name}</span></Link>)}</div>
        </div>
      </section>
      <div className="pt-16 lg:pt-24"><CtaBand title={`Book ${s.name.toLowerCase()} today`} body="Pick a clinician and a time that suits you. It takes about two minutes." /></div>
    </>
  );
}
