import type { Metadata } from "next";
import Link from "next/link";
import Faq, { faqJsonLd } from "@/components/Faq";
import { CtaBand, PageHeader } from "@/components/ui";
import { allFaqs, faqGroups } from "@/lib/data";

export const metadata: Metadata = { title: "FAQ", description: "Answers about video visits, prescriptions, privacy and pricing at Meridian Health.", alternates: { canonical: "/faq" } };

export default function FaqPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(allFaqs)) }} />
      <PageHeader title="Frequently asked questions" body="Everything you might want to know before your first visit. If you can’t find an answer, get in touch and we’ll reply within one business day." />
      <div className="container-x grid gap-12 py-14 lg:grid-cols-[220px_1fr] lg:gap-16 lg:py-20">
        <nav aria-label="FAQ topics" className="lg:sticky lg:top-28 lg:self-start">
          <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">{faqGroups.map((g) => <li key={g.id}><a href={`#${g.id}`} className="block rounded-lg px-3 py-2 text-[15px] font-medium text-muted hover:bg-sage-50 hover:text-brand">{g.title}</a></li>)}</ul>
        </nav>
        <div className="space-y-14">
          {faqGroups.map((g) => <section key={g.id} id={g.id} className="scroll-mt-28"><h2 className="mb-4 font-display text-2xl font-semibold">{g.title}</h2><Faq items={g.items} /></section>)}
          <p className="text-muted">Still have a question? <Link href="/contact" className="font-medium text-brand underline underline-offset-4">Contact our team</Link>.</p>
        </div>
      </div>
      <CtaBand title="Ready to book?" body="Choose a service and a time. It takes about two minutes." />
    </>
  );
}
