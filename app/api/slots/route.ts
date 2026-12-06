import { NextResponse } from "next/server";
import { freeSlots } from "@/lib/booking";
import { ANY, doctors, services } from "@/lib/data";

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const date = q.get("date") ?? "", doctor = q.get("doctor") ?? ANY, service = q.get("service") ?? undefined;
  const bad = !/^\d{4}-\d{2}-\d{2}$/.test(date) || ![ANY, ...doctors.map((d) => d.name)].includes(doctor)
    || (service !== undefined && !services.some((s) => s.slug === service)) || (doctor === ANY && !service);
  if (bad) return NextResponse.json({ error: "Invalid date, clinician or service" }, { status: 400 });
  return NextResponse.json({ slots: await freeSlots(date, doctor, service) });
}
