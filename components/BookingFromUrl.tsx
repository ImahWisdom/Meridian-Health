"use client";
import { useSearchParams } from "next/navigation";
import BookingForm from "./BookingForm";
import { doctors, services, times } from "@/lib/data";

/** Reads ?service=&doctor=&date=&time= in the browser. Only valid values are used, so a bad link can't pre-fill nonsense. */
export default function BookingFromUrl() {
  const sp = useSearchParams();
  const doc = doctors.find((d) => d.slug === sp.get("doctor"));
  const date = sp.get("date") ?? "", time = sp.get("time") ?? "", service = sp.get("service") ?? "";
  const initial = {
    ...(services.some((s) => s.slug === service) && { service }),
    ...(doc && { doctor: doc.name }),
    ...(/^\d{4}-\d{2}-\d{2}$/.test(date) && { date }),
    ...(times.includes(time) && { time }),
  };
  return <BookingForm key={sp.toString()} initial={initial} />;
}
