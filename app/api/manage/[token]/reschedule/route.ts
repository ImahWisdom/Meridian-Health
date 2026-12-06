import { NextResponse } from "next/server";
import { freeSlots } from "@/lib/booking";
import { db } from "@/lib/db";
import { notifyAdminUpdate, sendRescheduled } from "@/lib/email";
import { findByToken, isPast } from "@/lib/manage";
import { isRateLimited } from "@/lib/rateLimit";
import { firstErrors, rescheduleSchema } from "@/lib/validation";

export async function POST(req: Request, { params }: { params: { token: string } }) {
  if (isRateLimited(req, "manage", 30, 10 * 60e3)) return NextResponse.json({ error: "Too many requests. Please try again in a few minutes." }, { status: 429 });
  const parsed = rescheduleSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Please choose a valid day and time.", fields: firstErrors(parsed.error) }, { status: 400 });
  const { date, time } = parsed.data;

  const booking = await findByToken(params.token);
  if (!booking) return NextResponse.json({ error: "We couldn’t find that booking. It may have been cancelled." }, { status: 404 });
  if (isPast(booking.date)) return NextResponse.json({ error: "This visit has already taken place." }, { status: 409 });
  if (booking.date === date && booking.time === time) return NextResponse.json({ error: "That’s already your current time. Pick a different one." }, { status: 400 });

  const taken = { error: "That time was just taken. Please pick another." };
  if (!(await freeSlots(date, booking.doctor)).includes(time)) return NextResponse.json(taken, { status: 409 });
  const from = { date: booking.date, time: booking.time };
  let updated;
  try {
    // The unique (doctor, date, time) index makes this safe even if two people grab the slot at once. The reminder is re-armed for the new day.
    updated = await db.booking.update({ where: { id: booking.id }, data: { date, time, reminderSentAt: null } });
  } catch (e) {
    const code = (e as { code?: string }).code;
    if (code === "P2002") return NextResponse.json(taken, { status: 409 });
    if (code === "P2025") return NextResponse.json({ error: "We couldn’t find that booking. It may have been cancelled." }, { status: 404 });
    throw e;
  }
  const [emailed] = await Promise.all([sendRescheduled(updated, from), notifyAdminUpdate("rescheduled", updated, from)]);
  return NextResponse.json({ ok: true, date, time, emailed });
}
