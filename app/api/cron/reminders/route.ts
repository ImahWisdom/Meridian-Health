import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { sendReminder } from "@/lib/email";

export const dynamic = "force-dynamic";
const h = (s: string) => createHash("sha256").update(s).digest();

/** Sends a reminder for every visit happening tomorrow (UTC date) that hasn't had one. Call it once a day with `Authorization: Bearer $CRON_SECRET`. Safe to call repeatedly. */
async function run(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return NextResponse.json({ error: "CRON_SECRET is not configured" }, { status: 503 });
  if (!timingSafeEqual(h(req.headers.get("authorization") ?? ""), h(`Bearer ${secret}`))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const tomorrow = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
  const due = await db.booking.findMany({ where: { date: tomorrow, reminderSentAt: null } });
  let sent = 0, failed = 0;
  for (const b of due) {
    // Claim the booking first, so two overlapping runs can never send the same reminder twice.
    const claim = await db.booking.updateMany({ where: { id: b.id, reminderSentAt: null }, data: { reminderSentAt: new Date() } });
    if (claim.count !== 1) continue;
    if (await sendReminder(b)) sent++;
    else { failed++; await db.booking.updateMany({ where: { id: b.id }, data: { reminderSentAt: null } }); } // release the claim so the next run retries
  }
  return NextResponse.json({ date: tomorrow, due: due.length, sent, failed });
}
export const GET = run;
export const POST = run;
