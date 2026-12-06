const hits = new Map<string, number[]>();

/**
 * Best-effort sliding-window limiter, keyed by client IP. Returns true when the request should be rejected.
 * State lives in memory, so on serverless it limits per instance: enough to blunt casual abuse of a public demo,
 * not a substitute for an edge or Redis-backed limiter. With no client IP (local dev) it never limits.
 */
export function isRateLimited(req: Request, name: string, max: number, windowMs: number) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip");
  if (!ip) return false;
  const key = `${name}:${ip}`, now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) { hits.set(key, recent); return true; }
  recent.push(now); hits.set(key, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k);
  return false;
}
