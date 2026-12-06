import { randomBytes } from "node:crypto";
import { db } from "./db";

/** 192 bits of randomness, URL safe. Anyone holding the link can manage that one booking, so it must be unguessable. */
export const newToken = () => randomBytes(24).toString("base64url");
const TOKEN_RE = /^[A-Za-z0-9_-]{20,64}$/;

export async function findByToken(token: string) {
  if (!TOKEN_RE.test(token)) return null;
  return db.booking.findUnique({ where: { manageToken: token } });
}

/** Visits on an earlier day can no longer be changed. */
export const isPast = (date: string) => date < new Date().toISOString().slice(0, 10);
