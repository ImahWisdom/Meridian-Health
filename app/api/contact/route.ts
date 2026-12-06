import { NextResponse } from "next/server";
import { notifyContact } from "@/lib/email";
import { isRateLimited } from "@/lib/rateLimit";
import { contactSchema, firstErrors } from "@/lib/validation";

export async function POST(req: Request) {
  if (isRateLimited(req, "contact", 5, 10 * 60e3)) return NextResponse.json({ error: "Too many messages. Please try again later." }, { status: 429 });
  const parsed = contactSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Please fix the highlighted fields.", fields: firstErrors(parsed.error) }, { status: 400 });
  const delivered = await notifyContact(parsed.data);
  return NextResponse.json({ ok: true, delivered });
}
