import { afterEach, describe, expect, it, vi } from "vitest";
import { isValid, makeToken } from "@/lib/auth";

afterEach(() => { vi.restoreAllMocks(); process.env.ADMIN_SECRET = "test-secret-value"; });

describe("admin session token", () => {
  it("accepts a freshly issued token", async () => expect(await isValid(await makeToken())).toBe(true));
  it("rejects missing or malformed tokens", async () => {
    for (const t of [undefined, "", "garbage", "123."]) expect(await isValid(t)).toBe(false);
  });
  it("rejects a token with a tampered signature", async () => {
    const t = await makeToken();
    expect(await isValid(t.slice(0, -1) + (t.endsWith("0") ? "1" : "0"))).toBe(false);
  });
  it("rejects a token whose expiry was edited", async () => {
    const [, sig] = (await makeToken(1)).split(".");
    expect(await isValid(`${Date.now() + 999999999}.${sig}`)).toBe(false);
  });
  it("rejects an expired token", async () => {
    const t = await makeToken(1);
    vi.spyOn(Date, "now").mockReturnValue(Date.now() + 2 * 3600e3);
    expect(await isValid(t)).toBe(false);
  });
  it("rejects tokens signed with a different secret", async () => {
    const t = await makeToken();
    process.env.ADMIN_SECRET = "another-secret";
    expect(await isValid(t)).toBe(false);
  });
  it("fails closed when no secret is configured", async () => {
    const t = await makeToken();
    delete process.env.ADMIN_SECRET;
    expect(await isValid(t)).toBe(false);
  });
});
