// HMAC-signed session token using Web Crypto, so it works in both middleware (Edge) and route handlers (Node).
export const COOKIE = "mh_admin";
const enc = new TextEncoder();

async function mac(msg: string) {
  const secret = process.env.ADMIN_SECRET;
  if (!secret) throw new Error("ADMIN_SECRET is not set");
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(msg));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function makeToken(hours = 8) {
  const exp = Date.now() + hours * 3600e3;
  return `${exp}.${await mac(String(exp))}`;
}

export async function isValid(token?: string) {
  if (!token || !process.env.ADMIN_SECRET) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const good = await mac(exp);
  if (good.length !== sig.length) return false;
  let diff = 0;
  for (let i = 0; i < good.length; i++) diff |= good.charCodeAt(i) ^ sig.charCodeAt(i);
  return diff === 0;
}
