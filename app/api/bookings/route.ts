import { NextResponse } from "next/server";
import { bookingSchema, freeSlots, pickDoctor } from "@/lib/booking";
import { db } from "@/lib/db";
import { ANY } from "@/lib/data";
import { notifyAdmin, sendConfirmation } from "@/lib/email";
import { newToken } from "@/lib/manage";
import { isRateLimited } from "@/lib/rateLimit";
import { firstErrors } from "@/lib/validation";

export async function POST(req: Request) {
  if (isRateLimited(req, "book", 5, 10 * 60e3)) return NextResponse.json({ error: "Too many requests. Please try again in a few minutes." }, { status: 429 });
  const parsed = bookingSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Please fix the highlighted fields.", fields: firstErrors(parsed.error) }, { status: 400 });
  const b = parsed.data;
  const taken = { error: "That time was just booked. Please pick another." };

  if (!(await freeSlots(b.date, b.doctor, b.service)).includes(b.time)) return NextResponse.json(taken, { status: 409 });
  const doctor = b.doctor === ANY ? await pickDoctor(b.date, b.time, b.service) : b.doctor;
  if (!doctor) return NextResponse.json(taken, { status: 409 });

  const ref = "MH-" + Math.random().toString(36).slice(2, 8).toUpperCase();
  const manageToken = newToken();
  try {
    await db.booking.create({ data: { ...b, doctor, ref, manageToken } });
  } catch (e) {
    // The unique (doctor, date, time) index catches two people booking at the same instant.
    if ((e as { code?: string }).code === "P2002") return NextResponse.json(taken, { status: 409 });
    throw e;
  }
  // Failed emails must never undo a successful booking, so these report instead of throwing.
  const info = { ...b, doctor, ref, manageToken };
  const [emailed] = await Promise.all([sendConfirmation(info), notifyAdmin(info)]);
  // The booker receives their own private link so the confirmation screen can offer it too.
  return NextResponse.json({ ref, doctor, emailed, manageToken }, { status: 201 });
}
