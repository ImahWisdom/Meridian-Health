import { describe, expect, it } from "vitest";
import { EMAIL_RE, contactSchema, dateError, emailError, nameError, phoneError, suggestEmail } from "@/lib/validation";

describe("emailError", () => {
  it.each(["ada@example.com", "ada.obi+clinic@sub.example.co.uk", "o'brien@example.org", "a_b-c@my-domain.io", "  ada@example.com  "])("accepts %s", (v) => expect(emailError(v)).toBeNull());
  it.each([
    ["", /Enter your email/], ["ada", /missing an @/], ["ada@@example.com", /more than one @/], ["@example.com", /before the @/], ["ada@", /domain after the @/],
    ["ada@example", /ending like \.com/], ["ada@example.c", /at least two letters/], ["ada@example.123", /at least two letters/], ["ada@.example.com", /start or end with a dot/],
    ["ada@example..com", /two dots/], [".ada@example.com", /start or end with a dot/], ["ada..obi@example.com", /two dots/], ["ada obi@example.com", /spaces/],
    ["ada(x)@example.com", /character that isn’t allowed/], ["ada@exa_mple.com", /character that isn’t allowed/], ["ada@-example.com", /character that isn’t allowed/],
  ])("explains what is wrong with %j", (v, msg) => expect(emailError(v)).toMatch(msg));
  it("rejects over-long addresses", () => expect(emailError(`${"a".repeat(65)}@example.com`)).toMatch(/too long/));
  it("agrees with the regex: a valid address matches, an invalid one does not", () => {
    expect(EMAIL_RE.test("ada@example.com")).toBe(true);
    expect(EMAIL_RE.test("ada@example")).toBe(false);
    expect(EMAIL_RE.test("ada..obi@example.com")).toBe(false);
  });
});

describe("suggestEmail", () => {
  it("fixes common domain typos", () => {
    expect(suggestEmail("ada@gmial.com")).toBe("ada@gmail.com");
    expect(suggestEmail("ada@Hotmail.con")).toBe("ada@hotmail.com");
  });
  it("stays quiet for correct or unknown domains", () => {
    expect(suggestEmail("ada@gmail.com")).toBeNull();
    expect(suggestEmail("ada@company.io")).toBeNull();
    expect(suggestEmail("ada")).toBeNull();
  });
});

describe("nameError", () => {
  it.each(["Ada Obi", "Mary-Jane O’Neil", "José Álvarez", "Li Wei", "Dr. Ada Obi"])("accepts %s", (v) => expect(nameError(v)).toBeNull());
  it.each([["", /Enter your full name/], ["A", /at least 2/], ["Ada", /first and last/], ["Ada 123", /letters, spaces/], ["<b>Ada</b> Obi", /letters, spaces/], ["x".repeat(81), /under 80/]])("rejects %j", (v, m) => expect(nameError(v)).toMatch(m));
});

describe("phoneError", () => {
  it.each(["", "+1 415 555 0123", "(415) 555-0123", "08012345678", "+2348012345678"])("accepts %j", (v) => expect(phoneError(v)).toBeNull());
  it.each(["12345", "call me", "+1 415 555 0123 ext 5", "4155550123+", "1".repeat(16)])("rejects %j", (v) => expect(phoneError(v)).not.toBeNull());
});

describe("dateError", () => {
  const day = (n: number) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
  it("accepts today and a date within 90 days", () => { expect(dateError(day(0))).toBeNull(); expect(dateError(day(60))).toBeNull(); });
  it("rejects the past, the far future, nonsense and impossible dates", () => {
    expect(dateError(day(-1))).toMatch(/past/);
    expect(dateError(day(120))).toMatch(/90 days/);
    expect(dateError("")).toMatch(/Choose a date/);
    expect(dateError("tomorrow")).toMatch(/valid date/);
    expect(dateError("2023-02-31")).toMatch(/valid date/);
  });
});

describe("contactSchema", () => {
  const ok = { name: "Ada Obi", email: "ada@example.com", topic: "Billing", message: "I have a question about my receipt." };
  it("accepts a valid message", () => expect(contactSchema.safeParse(ok).success).toBe(true));
  it.each([{ topic: "Weather" }, { message: "Hi" }, { email: "ada@" }, { name: "Ada" }])("rejects %j", (patch) => expect(contactSchema.safeParse({ ...ok, ...patch }).success).toBe(false));
});
