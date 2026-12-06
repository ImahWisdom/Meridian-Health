import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { sendCancellation } from "@/lib/email";

// Cancelling deletes the row, which also frees the (doctor, date, time) slot for rebooking.
export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const booking = await db.booking.findUnique({ where: { id: params.id } });
  if (!booking) return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  try {
    await db.booking.delete({ where: { id: params.id } });
  } catch (e) {
    if ((e as { code?: string }).code === "P2025") return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    throw e;
  }
  const emailed = await sendCancellation(booking);
  return NextResponse.json({ ok: true, emailed });
}
