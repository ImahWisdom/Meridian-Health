import { db } from "./db";
import { ANY, doctors, doctorsFor, times } from "./data";
export { bookingSchema } from "./validation";

/** Times still free on a date. For "first available", only clinicians who offer the service count toward capacity. */
export async function freeSlots(date: string, doctor: string, service?: string) {
  const names = (doctor === ANY ? (service ? doctorsFor(service) : doctors) : [{ name: doctor }]).map((d) => d.name);
  const rows = await db.booking.findMany({ where: { date, doctor: { in: names } }, select: { time: true } });
  return times.filter((t) => rows.filter((r) => r.time === t).length < names.length);
}

/** The first clinician offering the service who is not already booked at that time. */
export async function pickDoctor(date: string, time: string, service: string) {
  const taken = await db.booking.findMany({ where: { date, time }, select: { doctor: true } });
  return doctorsFor(service).find((d) => !taken.some((t) => t.doctor === d.name))?.name;
}
