import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/Icon";
import { Avatar, CtaBand, Heading, PageHeader } from "@/components/ui";
import { doctors, stats } from "@/lib/data";

export const metadata: Metadata = { title: "About us", description: "Meridian Health was built to make good primary and specialist care easy to reach. Learn about our approach, our clinical standards and the people behind it.", alternates: { canonical: "/about" } };

const principles = [
  { icon: "clock", title: "Respect people’s time", body: "Waiting rooms, travel and phone queues are the biggest barriers to care. We designed every step to remove them." },
  { icon: "users", title: "Continuity over convenience alone", body: "Quick access matters, but so does knowing your doctor. Patients can choose and keep a clinician." },
  { icon: "shield-check", title: "Honest about limits", body: "Video care can’t do everything. We tell patients when they need an in-person visit and help them get one." },
];
const standards = [
  ["Credentials checked", "Every clinician is licensed and board-certified, and their credentials are verified before they see a patient."],
  ["Clinical review", "A medical director reviews a sample of visits each month and shares feedback with every clinician."],
  ["Clear escalation", "Written protocols tell clinicians when to refer patients for urgent or in-person care."],
  ["Privacy by default", "Visits are encrypted and never recorded, and patient data is never sold or used for advertising."],
];
const timeline = [["2021", "Meridian opens with two clinicians offering primary care by video."], ["2022", "Mental wellness and skin care launch, with a dedicated team for each."], ["2024", "Long-term condition programmes begin, with readings reviewed before every visit."], ["Today", "More than 120,000 visits completed and a patient rating of 4.9 out of 5."]];

export default function About() {
  return (
    <>
      <PageHeader title="We built the clinic we wished existed" body="Good care shouldn’t depend on how far you live from a clinic or how long you can wait. Meridian Health brings licensed doctors to you, by video, seven days a week." />
      <section className="container-x grid gap-12 py-16 lg:grid-cols-[1fr_1fr] lg:gap-20 lg:py-24">
        <div className="space-y-5 text-lg leading-relaxed text-muted">
          <p>Meridian started with a simple frustration: a sore throat that took three days to get an appointment for, and a two-hour round trip to hear “it’s viral”. We thought there had to be a better way to deliver everyday care.</p>
          <p>Today our clinicians see patients for primary care, mental health, skin conditions, women’s health and long-term conditions, all by video. Every visit ends with a plan, and every plan is saved to a record the patient owns.</p>
          <p>We’re a small team of doctors, designers and engineers, and we measure ourselves on one thing: whether patients get better care with less hassle.</p>
        </div>
        <dl className="grid grid-cols-2 gap-px self-start overflow-hidden rounded-xl border border-line bg-line">
          {stats.map((s) => <div key={s.label} className="bg-white p-6"><dt className="font-display text-3xl font-semibold text-brand">{s.value}</dt><dd className="mt-1 text-sm leading-snug text-muted">{s.label}</dd></div>)}
        </dl>
      </section>

      <section className="border-y border-line bg-sage-50 py-16 lg:py-24">
        <div className="container-x">
          <Heading title="What we believe" />
          <div className="mt-10 grid gap-5 md:grid-cols-3">{principles.map((p) => <div key={p.title} className="rounded-xl border border-line bg-white p-6"><span className="grid h-11 w-11 place-items-center rounded-lg bg-sage-100 text-brand"><Icon name={p.icon} /></span><h3 className="mt-4 font-display text-lg font-semibold">{p.title}</h3><p className="mt-2 leading-relaxed text-muted">{p.body}</p></div>)}</div>
        </div>
      </section>

      <section className="container-x grid gap-12 py-16 lg:grid-cols-2 lg:gap-20 lg:py-24">
        <div>
          <Heading title="How we keep care safe and consistent" />
          <dl className="mt-8 divide-y divide-line border-y border-line">{standards.map(([t, b]) => <div key={t} className="py-5"><dt className="font-display text-lg font-semibold">{t}</dt><dd className="mt-1 leading-relaxed text-muted">{b}</dd></div>)}</dl>
        </div>
        <div>
          <Heading title="Our story so far" />
          <ol className="mt-8 space-y-6 border-l border-line pl-7">{timeline.map(([y, t]) => <li key={y} className="relative"><span className="absolute -left-[34px] top-1.5 h-3 w-3 rounded-full border-2 border-brand bg-white" /><p className="font-display text-lg font-semibold text-brand">{y}</p><p className="mt-1 leading-relaxed text-muted">{t}</p></li>)}</ol>
        </div>
      </section>

      <section className="border-t border-line bg-sage-50 py-16">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-4"><Heading title="The people you’ll see" /><Link href="/doctors" className="btn btn-outline">Meet all clinicians</Link></div>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{doctors.slice(0, 4).map((d) => <li key={d.slug}><Link href={`/doctors/${d.slug}`} className="flex items-center gap-3 rounded-xl border border-line bg-white p-4 transition-colors hover:border-brand"><Avatar name={d.name} tone={d.tone} className="h-12 w-12 text-base" /><span><span className="block font-medium">{d.name}</span><span className="block text-sm text-muted">{d.role}</span></span></Link></li>)}</ul>
          <p className="mt-10 max-w-2xl text-sm leading-relaxed text-muted">Meridian Health is a fictional company created as a software portfolio project. The clinicians, figures and reviews on this site are illustrative, and nothing here is medical advice.</p>
        </div>
      </section>
      <div className="pt-16 lg:pt-24"><CtaBand title="Experience care that fits your day" body="Book a visit in about two minutes." /></div>
    </>
  );
}
