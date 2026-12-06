import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { notifyAdminUpdate, sendCancellation } from "@/lib/email";
import { findByToken, isPast } from "@/lib/manage";
import { isRateLimited } from "@/lib/rateLimit";

export async function POST(req: Request, { params }: { params: { token: string } }) {
  if (isRateLimited(req, "manage", 30, 10 * 60e3)) return NextResponse.json({ error: "Too many requests. Please try again in a few minutes." }, { status: 429 });
  const booking = await findByToken(params.token);
  if (!booking) return NextResponse.json({ error: "We couldn’t find that booking. It may already have been cancelled." }, { status: 404 });
  if (isPast(booking.date)) return NextResponse.json({ error: "This visit has already taken place." }, { status: 409 });
  try {
    await db.booking.delete({ where: { id: booking.id } });
  } catch (e) {
    if ((e as { code?: string }).code === "P2025") return NextResponse.json({ error: "We couldn’t find that booking. It may already have been cancelled." }, { status: 404 });
    throw e;
  }
  const [emailed] = await Promise.all([sendCancellation(booking), notifyAdminUpdate("cancelled", booking)]);
  return NextResponse.json({ ok: true, emailed });
}
