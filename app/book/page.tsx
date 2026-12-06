import type { Metadata } from "next";
import { Suspense } from "react";
import BookingFromUrl from "@/components/BookingFromUrl";

export const metadata: Metadata = { title: "Book a visit", description: "Choose a service, clinician and time for your video visit. It takes about two minutes.", alternates: { canonical: "/book" } };

export default function Book() {
  return (
    <div className="bg-sage-50">
      <div className="container-x py-12 lg:py-16">
        <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">Book a visit</h1>
        <p className="mt-3 max-w-xl text-lg text-muted">It takes about two minutes. This is a demo site, so please don’t enter real personal or medical information.</p>
        <div className="mt-10">
          <Suspense fallback={<div className="h-[32rem] animate-pulse rounded-2xl bg-sage-100" aria-label="Loading booking form" />}><BookingFromUrl /></Suspense>
        </div>
      </div>
    </div>
  );
}
