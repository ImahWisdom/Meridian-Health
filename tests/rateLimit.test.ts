import { afterEach, describe, expect, it, vi } from "vitest";
import { isRateLimited } from "@/lib/rateLimit";

const req = (ip?: string) => new Request("http://t/x", { headers: ip ? { "x-forwarded-for": ip } : {} });
afterEach(() => vi.restoreAllMocks());

describe("isRateLimited", () => {
  it("never limits requests without a client IP (local dev)", () => {
    for (let i = 0; i < 20; i++) expect(isRateLimited(req(), "t-noip", 2, 1000)).toBe(false);
  });
  it("allows up to max requests, then limits", () => {
    const r = req("1.1.1.1");
    expect([1, 2, 3].map(() => isRateLimited(r, "t-max", 3, 60000))).toEqual([false, false, false]);
    expect(isRateLimited(r, "t-max", 3, 60000)).toBe(true);
  });
  it("tracks each IP and each bucket separately", () => {
    expect(isRateLimited(req("2.2.2.2"), "t-a", 1, 60000)).toBe(false);
    expect(isRateLimited(req("2.2.2.2"), "t-a", 1, 60000)).toBe(true);
    expect(isRateLimited(req("3.3.3.3"), "t-a", 1, 60000)).toBe(false);
    expect(isRateLimited(req("2.2.2.2"), "t-b", 1, 60000)).toBe(false);
  });
  it("uses the first address in x-forwarded-for", () => {
    expect(isRateLimited(req("4.4.4.4, 10.0.0.1"), "t-xff", 1, 60000)).toBe(false);
    expect(isRateLimited(req("4.4.4.4, 10.9.9.9"), "t-xff", 1, 60000)).toBe(true);
  });
  it("frees the allowance once the window passes", () => {
    const r = req("5.5.5.5");
    expect(isRateLimited(r, "t-win", 1, 1000)).toBe(false);
    expect(isRateLimited(r, "t-win", 1, 1000)).toBe(true);
    vi.spyOn(Date, "now").mockReturnValue(Date.now() + 2000);
    expect(isRateLimited(r, "t-win", 1, 1000)).toBe(false);
  });
});
