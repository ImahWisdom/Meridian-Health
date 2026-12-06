import type { Metadata } from "next";
import Link from "next/link";
import ManageBooking from "@/components/ManageBooking";
import { services } from "@/lib/data";
import { findByToken, isPast } from "@/lib/manage";

// The link is private: keep it out of search results and don't leak it through referrers.
export const metadata: Metadata = { title: "Manage your visit", robots: { index: false, follow: false }, referrer: "no-referrer" };
export const dynamic = "force-dynamic";

export default async function Manage({ params }: { params: { token: string } }) {
  const b = await findByToken(params.token);
  if (!b) return (
    <div className="bg-sage-50">
      <div className="container-x py-20 text-center">
        <h1 className="font-display text-3xl font-semibold">This link isn’t valid</h1>
        <p className="mx-auto mt-3 max-w-md text-muted">The visit may have been cancelled, or part of the link may be missing. If you copied it from an email, check that the whole link was copied.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3"><Link href="/book" className="btn btn-primary">Book a visit</Link><Link href="/contact" className="btn btn-outline">Contact us</Link></div>
      </div>
    </div>
  );
  return (
    <div className="bg-sage-50">
      <div className="container-x py-12 lg:py-16">
        <h1 className="mb-8 text-center font-display text-4xl font-semibold tracking-tight">Manage your visit</h1>
        <ManageBooking token={params.token} booking={{ ref: b.ref, service: services.find((s) => s.slug === b.service)?.name ?? b.service, doctor: b.doctor, date: b.date, time: b.time, name: b.name, past: isPast(b.date) }} />
      </div>
    </div>
  );
}
