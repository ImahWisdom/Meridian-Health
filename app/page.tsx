import Link from "next/link";
import Faq, { faqJsonLd } from "@/components/Faq";
import Icon from "@/components/Icon";
import QuickStart from "@/components/QuickStart";
import { Avatar, CtaBand, Heading, Stars } from "@/components/ui";
import { allFaqs, doctors, services, stats, steps, testimonials } from "@/lib/data";

const why = [
  { icon: "users", title: "The same clinician each time", body: "Choose a preferred doctor and keep seeing them, so you never have to retell your story." },
  { icon: "file-text", title: "Records that are yours", body: "Visit notes, test results and prescriptions live in one place you can download at any time." },
  { icon: "pill", title: "Prescriptions handled", body: "Your doctor sends prescriptions straight to the pharmacy you choose, with no paper and no chasing." },
  { icon: "shield-check", title: "Private by design", body: "Video visits are encrypted and never recorded. Only you and your care team see your information." },
];
const compare = [["Time to see a clinician", "About 8 minutes", "Days to weeks"], ["Travel and parking", "None", "Often 1 to 2 hours"], ["Prescriptions", "Sent to your pharmacy", "Collected after the visit"], ["Follow-up questions", "Free for 7 days", "Usually a new appointment"]];

export default function Home() {
  const [featured, ...others] = testimonials;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(allFaqs.slice(0, 6))) }} />
      <section className="border-b border-line bg-sage-50">
        <div className="container-x grid items-center gap-12 py-14 lg:grid-cols-[1.1fr_.9fr] lg:gap-16 lg:py-24">
          <div>
            <h1 className="font-display text-[2.6rem] font-semibold leading-[1.03] tracking-tight sm:text-6xl lg:text-[4.25rem]">Healthcare that fits around your day.</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted sm:text-xl">See a licensed doctor by video, usually within minutes. Get prescriptions sent to your pharmacy and keep every record in one place.</p>
            <ul className="mt-8 space-y-3">
              {["No waiting rooms or travel", "Prescriptions sent to your pharmacy", "Visits from $29, no membership needed"].map((t) => (
                <li key={t} className="flex items-center gap-3 text-[17px]"><span className="grid h-6 w-6 place-items-center rounded-full bg-brand text-white"><Icon name="check" className="h-3.5 w-3.5" strokeWidth={3} /></span>{t}</li>
              ))}
            </ul>
            <div className="mt-8 flex items-center gap-3 text-[15px] text-muted"><Stars value={5} /><span><strong className="text-ink">4.9</strong> from 18,400 patient reviews</span></div>
          </div>
          <QuickStart />
        </div>
      </section>

      <section aria-label="Meridian Health in numbers" className="border-b border-line">
        <dl className="container-x grid grid-cols-2 gap-y-8 py-10 lg:grid-cols-4 lg:divide-x lg:divide-line">
          {stats.map((s) => (
            <div key={s.label} className="lg:px-8 lg:first:pl-0">
              <dt className="font-display text-4xl font-semibold tracking-tight text-brand">{s.value}</dt>
              <dd className="mt-1 max-w-[14rem] text-[15px] leading-snug text-muted">{s.label}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="bg-sage-50 py-16 lg:py-24">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <Heading title="Care for the things that fill a waiting room" body="Most everyday health needs don’t need a trip to a clinic. For anything that does, we’ll say so and point you to the right place." />
            <Link href="/services" className="btn btn-outline">All services <Icon name="arrow-right" className="h-4 w-4" /></Link>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {services.map((s) => (
              <Link key={s.slug} href={`/services/${s.slug}`} className="group flex items-start gap-4 rounded-xl border border-line bg-white p-5 transition-colors hover:border-brand">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-sage-100 text-brand"><Icon name={s.icon} /></span>
                <span className="flex-1">
                  <span className="block font-display text-lg font-semibold">{s.name}</span>
                  <span className="mt-1 block text-[15px] leading-relaxed text-muted">{s.short}</span>
                  <span className="mt-3 flex flex-wrap gap-x-4 text-sm font-medium text-brand"><span>From ${s.price}</span><span>{s.wait}</span></span>
                </span>
                <Icon name="arrow-right" className="mt-1 h-5 w-5 text-muted transition-transform group-hover:translate-x-1 group-hover:text-brand" />
              </Link>
            ))}
            <Link href="/book" className="flex flex-col justify-center rounded-xl border border-dashed border-brand/40 p-6 transition-colors hover:bg-white">
              <span className="font-display text-lg font-semibold">Not sure where to start?</span>
              <span className="mt-1 text-[15px] text-muted">Book primary care. Your doctor will assess you and refer you on if you need a specialist.</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="container-x grid gap-14 lg:grid-cols-[.8fr_1.2fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Heading title="How a visit works" body="From booking to follow-up, everything happens in one place, and most visits take less time than the drive to a clinic." />
            <Link href="/book" className="btn btn-primary mt-8">Book a visit</Link>
          </div>
          <ol>
            {steps.map((s, i) => (
              <li key={s.title} className="group relative pb-10 pl-14 last:pb-0">
                <span className="absolute left-0 top-0 grid h-9 w-9 place-items-center rounded-full bg-brand text-sm font-semibold text-white">{i + 1}</span>
                <span className="absolute left-[17px] top-11 h-[calc(100%-2.75rem)] w-px bg-line group-last:hidden" />
                <h3 className="font-display text-xl font-semibold">{s.title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{s.body}</p>
                <p className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-brand"><Icon name="clock" className="h-4 w-4" />{s.meta}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-y border-line bg-sage-50 py-16 lg:py-24">
        <div className="container-x grid gap-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <Heading title="Why people stay with Meridian" />
            <ul className="mt-10 space-y-7">
              {why.map((w) => (
                <li key={w.title} className="flex gap-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-white text-brand ring-1 ring-line"><Icon name={w.icon} /></span>
                  <div><h3 className="font-display text-lg font-semibold">{w.title}</h3><p className="mt-1 leading-relaxed text-muted">{w.body}</p></div>
                </li>
              ))}
            </ul>
          </div>
          <div className="self-center">
            <div className="overflow-hidden rounded-xl border border-line bg-white shadow-card">
              <table className="w-full text-left text-[15px]">
                <caption className="sr-only">Meridian Health compared with a typical in-person clinic</caption>
                <thead><tr className="border-b border-line bg-sage-100 text-sm"><th scope="col" className="p-4 font-medium text-muted"><span className="sr-only">Measure</span></th><th scope="col" className="p-4 font-semibold text-brand">Meridian</th><th scope="col" className="p-4 font-medium text-muted">Typical clinic</th></tr></thead>
                <tbody>{compare.map(([a, b, c]) => <tr key={a} className="border-b border-line last:border-0"><th scope="row" className="p-4 font-medium">{a}</th><td className="p-4 font-medium text-brand">{b}</td><td className="p-4 text-muted">{c}</td></tr>)}</tbody>
              </table>
            </div>
            <p className="mt-3 text-[13px] text-muted">Illustrative comparison based on typical in-person primary care.</p>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <Heading title="Meet some of our clinicians" body="Every Meridian doctor is licensed, board-certified and experienced in video care." />
            <Link href="/doctors" className="btn btn-outline">All doctors <Icon name="arrow-right" className="h-4 w-4" /></Link>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {doctors.slice(0, 4).map((d) => (
              <Link key={d.slug} href={`/doctors/${d.slug}`} className="group rounded-xl border border-line p-5 transition-colors hover:border-brand">
                <Avatar name={d.name} tone={d.tone} className="h-16 w-16 text-xl" />
                <h3 className="mt-4 font-display text-lg font-semibold">{d.name}</h3>
                <p className="text-[15px] text-brand">{d.role}</p>
                <p className="mt-3 text-sm text-muted">{d.years} years in practice</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-muted"><Icon name="star" className="h-3.5 w-3.5 text-amber-500" strokeWidth={0} />{d.rating} · {d.visits.toLocaleString("en-US")} visits</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-sage-50 py-16 lg:py-24">
        <div className="container-x">
          <Heading title="What patients say" />
          <div className="mt-10 grid gap-5 lg:grid-cols-[1.25fr_1fr]">
            <figure className="flex flex-col justify-between rounded-xl bg-brand-900 p-8 text-white sm:p-10">
              <blockquote className="font-display text-2xl font-medium leading-snug sm:text-[1.75rem]">“{featured.quote}”</blockquote>
              <figcaption className="mt-8 flex items-center justify-between gap-4 text-[15px]"><span><strong>{featured.name}</strong><span className="text-white/65"> · {featured.service} visit</span></span><span className="text-lime"><Stars value={featured.rating} /></span></figcaption>
            </figure>
            <div className="grid gap-5">
              {others.map((t) => (
                <figure key={t.name} className="rounded-xl border border-line bg-white p-6">
                  <Stars value={t.rating} />
                  <blockquote className="mt-3 leading-relaxed">“{t.quote}”</blockquote>
                  <figcaption className="mt-4 text-sm text-muted"><strong className="text-ink">{t.name}</strong> · {t.service} visit</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="container-x grid gap-12 lg:grid-cols-[.8fr_1.2fr] lg:gap-20">
          <div>
            <Heading title="Questions, answered" body="The basics of how Meridian works. You’ll find more on the FAQ page." />
            <Link href="/faq" className="btn btn-outline mt-8">Read all FAQs</Link>
          </div>
          <Faq items={allFaqs.slice(0, 6)} />
        </div>
      </section>

      <CtaBand title="See a doctor today" body="Choose a time that suits you. Most patients are seen within minutes of their appointment." />
    </>
  );
}
