import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Icon from "@/components/Icon";
import NextAvailable from "@/components/NextAvailable";
import { Avatar, Breadcrumb, CtaBand, Stars } from "@/components/ui";
import { doctors, services } from "@/lib/data";

type P = { params: { slug: string } };
const find = (slug: string) => doctors.find((d) => d.slug === slug);
export const generateStaticParams = () => doctors.map((d) => ({ slug: d.slug }));
export const dynamicParams = false; // unknown slugs return a real 404

export function generateMetadata({ params }: P): Metadata {
  const d = find(params.slug);
  if (!d) return {};
  const description = `${d.name} is a ${d.role.toLowerCase()} with ${d.years} years of experience, seeing patients by video. ${d.bio}`.slice(0, 158);
  return { title: `${d.name}, ${d.role}`, description, alternates: { canonical: `/doctors/${d.slug}` }, openGraph: { title: `${d.name}, ${d.role}`, description, type: "profile" } };
}

export default function Doctor({ params }: P) {
  const d = find(params.slug);
  if (!d) notFound();
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://meridian-health.example.com";
  const ld = { "@context": "https://schema.org", "@type": "Physician", name: d.name, description: d.bio, medicalSpecialty: d.role, knowsLanguage: d.langs, url: `${site}/doctors/${d.slug}`, worksFor: { "@type": "MedicalOrganization", name: "Meridian Health", url: site } };
  const treats = services.filter((s) => d.services.includes(s.slug));
  const facts = [["Experience", `${d.years} years`], ["Visits completed", d.visits.toLocaleString("en-US")], ["Languages", d.langs.join(", ")], ["Training", d.education.join(", ")]];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <header className="border-b border-line bg-sage-50">
        <div className="container-x py-12 lg:py-16">
          <Breadcrumb items={[["Home", "/"], ["Doctors", "/doctors"], [d.name]]} />
          <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-center">
            <Avatar name={d.name} tone={d.tone} className="h-28 w-28 text-4xl" />
            <div>
              <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">{d.name}</h1>
              <p className="mt-1 text-xl text-brand">{d.role}</p>
              <p className="mt-3 flex items-center gap-2 text-[15px] text-muted"><Stars value={d.rating} /><span><strong className="text-ink">{d.rating}</strong> · {d.visits.toLocaleString("en-US")} visits</span></p>
            </div>
          </div>
        </div>
      </header>
      <div className="container-x grid gap-12 py-14 lg:grid-cols-[1fr_340px] lg:gap-16 lg:py-20">
        <article className="space-y-12">
          <section><h2 className="font-display text-2xl font-semibold">About {d.name.split(" ")[1]}</h2><p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted">{d.bio}</p></section>
          <dl className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2">{facts.map(([k, v]) => <div key={k} className="bg-white p-5"><dt className="text-sm text-muted">{k}</dt><dd className="mt-1 font-medium">{v}</dd></div>)}</dl>
          <section><h2 className="font-display text-2xl font-semibold">Areas of focus</h2><ul className="mt-4 flex flex-wrap gap-2">{d.focus.map((f) => <li key={f} className="chip !px-4 !py-1.5 !text-[15px] !text-ink">{f}</li>)}</ul></section>
          <section>
            <h2 className="font-display text-2xl font-semibold">Services offered</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">{treats.map((s) => <li key={s.slug}><Link href={`/services/${s.slug}`} className="group flex items-center gap-3 rounded-xl border border-line p-4 transition-colors hover:border-brand"><span className="grid h-10 w-10 place-items-center rounded-lg bg-sage-100 text-brand"><Icon name={s.icon} className="h-5 w-5" /></span><span className="flex-1"><span className="block font-medium">{s.name}</span><span className="block text-sm text-muted">From ${s.price} · {s.wait}</span></span><Icon name="arrow-right" className="h-4 w-4 text-muted group-hover:text-brand" /></Link></li>)}</ul>
          </section>
        </article>
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-line bg-white p-6 shadow-card">
            <h2 className="font-display text-xl font-semibold">Next available</h2>
            <p className="mb-5 mt-1 text-sm text-muted">Pick a time to start booking.</p>
            <NextAvailable slug={d.slug} name={d.name} service={d.services[0]} />
            <Link href={`/book?service=${d.services[0]}&doctor=${d.slug}`} className="btn btn-primary mt-6 w-full">Book with {d.name.split(" ")[1]}</Link>
          </div>
        </aside>
      </div>
      <CtaBand title="Prefer to see the first available doctor?" body="Choose a service and we’ll match you with whoever can see you soonest." />
    </>
  );
}
