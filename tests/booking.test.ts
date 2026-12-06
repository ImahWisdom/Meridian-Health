/* eslint-disable @typescript-eslint/no-explicit-any */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { db } from "@/lib/db";
import { bookingSchema, freeSlots, pickDoctor } from "@/lib/booking";
import { ANY, doctors, doctorsFor, times } from "@/lib/data";

vi.mock("@/lib/db", async () => ({ db: (await import("./fakeDb")).createFakeDb() }));
const fake = db as any;
const DATE = new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10);
const SVC = "primary-care";
const pool = doctorsFor(SVC);
const valid = { service: SVC, doctor: ANY, date: DATE, time: "9:00 AM", name: "Ada Obi", email: "ada@example.com" };
const book = (doctor: string, time = "9:00 AM") => fake.booking.create({ data: { ...valid, doctor, time, ref: Math.random().toString() } });

beforeEach(() => fake.reset());

describe("bookingSchema", () => {
  it("accepts a valid booking and fills optional fields", () => {
    const r = bookingSchema.parse(valid);
    expect(r.phone).toBe(""); expect(r.notes).toBe("");
  });
  it("trims names and lowercases emails", () => {
    const r = bookingSchema.parse({ ...valid, name: "  Ada Obi  ", email: "  Ada@Example.COM " });
    expect(r.name).toBe("Ada Obi"); expect(r.email).toBe("ada@example.com");
  });
  it.each([
    ["past date", { date: "2000-01-01" }], ["malformed date", { date: "15/01/2099" }], ["date too far ahead", { date: "2099-01-15" }],
    ["unknown time", { time: "4:20 AM" }], ["unknown service", { service: "plastic-surgery" }], ["unknown doctor", { doctor: "Dr. Nobody" }],
    ["bad email", { email: "not-an-email" }], ["one-letter name", { name: "A" }], ["single-word name", { name: "Ada" }], ["bad phone", { phone: "call me" }],
  ])("rejects %s", (_, patch) => expect(bookingSchema.safeParse({ ...valid, ...patch }).success).toBe(false));
  it("rejects a clinician who doesn’t offer the chosen service", () => {
    const r = bookingSchema.safeParse({ ...valid, service: "skin-care", doctor: pool[0].name });
    expect(r.success).toBe(false);
    if (!r.success) expect(r.error.issues[0].path).toEqual(["doctor"]);
  });
  it("accepts a clinician who offers the service", () => expect(bookingSchema.safeParse({ ...valid, doctor: pool[0].name }).success).toBe(true));
});

describe("freeSlots", () => {
  it("returns every time on an empty day", async () => expect(await freeSlots(DATE, ANY, SVC)).toEqual(times));
  it("removes a time once a specific clinician is booked, for that clinician only", async () => {
    await book(pool[0].name);
    expect(await freeSlots(DATE, pool[0].name)).not.toContain("9:00 AM");
    expect(await freeSlots(DATE, pool[1].name)).toContain("9:00 AM");
  });
  it("keeps a time open for first available while any clinician for the service is free", async () => {
    for (const d of pool.slice(0, -1)) await book(d.name);
    expect(await freeSlots(DATE, ANY, SVC)).toContain("9:00 AM");
  });
  it("closes a time once every clinician for the service is booked", async () => {
    for (const d of pool) await book(d.name);
    expect(await freeSlots(DATE, ANY, SVC)).not.toContain("9:00 AM");
  });
  it("ignores bookings with clinicians who don’t offer the service", async () => {
    const other = doctorsFor("skin-care")[0];
    await book(other.name);
    expect(await freeSlots(DATE, ANY, SVC)).toContain("9:00 AM");
  });
  it("ignores bookings on other dates", async () => {
    await fake.booking.create({ data: { ...valid, doctor: pool[0].name, date: "2099-01-16", ref: "x" } });
    expect(await freeSlots(DATE, pool[0].name)).toEqual(times);
  });
});

describe("pickDoctor", () => {
  it("picks the first clinician for the service", async () => expect(await pickDoctor(DATE, "9:00 AM", SVC)).toBe(pool[0].name));
  it("skips clinicians who are already booked", async () => {
    await book(pool[0].name);
    expect(await pickDoctor(DATE, "9:00 AM", SVC)).toBe(pool[1].name);
  });
  it("returns undefined when every clinician for the service is booked", async () => {
    for (const d of pool) await book(d.name);
    expect(await pickDoctor(DATE, "9:00 AM", SVC)).toBeUndefined();
  });
  it("only ever picks a clinician who offers the service", async () => {
    const name = await pickDoctor(DATE, "9:00 AM", "skin-care");
    expect(doctors.find((d) => d.name === name)?.services).toContain("skin-care");
  });
});
