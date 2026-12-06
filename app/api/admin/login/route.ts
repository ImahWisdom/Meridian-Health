import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { COOKIE, makeToken } from "@/lib/auth";
import { isRateLimited } from "@/lib/rateLimit";

const h = (s: string) => createHash("sha256").update(s).digest();

export async function POST(req: Request) {
  if (isRateLimited(req, "login", 8, 10 * 60e3)) return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
  const { password } = await req.json().catch(() => ({}));
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || typeof password !== "string" || !timingSafeEqual(h(password), h(expected)))
    return NextResponse.json({ error: "Incorrect password" }, { status: 401 });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, await makeToken(), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 8 * 3600 });
  return res;
}
