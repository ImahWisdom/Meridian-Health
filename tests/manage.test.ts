/* eslint-disable @typescript-eslint/no-explicit-any */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { db } from "@/lib/db";
import { notifyAdminUpdate, sendCancellation, sendReminder, sendRescheduled } from "@/lib/email";
import { POST as cancel } from "@/app/api/manage/[token]/cancel/route";
import { POST as reschedule } from "@/app/api/manage/[token]/reschedule/route";
import { GET as remind, POST as remindPost } from "@/app/api/cron/reminders/route";
import { doctorsFor } from "@/lib/data";

vi.mock("@/lib/db", async () => ({ db: (await import("./fakeDb")).createFakeDb() }));
vi.mock("@/lib/email", () => ({ sendCancellation: vi.fn(async () => true), sendRescheduled: vi.fn(async () => true), sendReminder: vi.fn(async () => true), notifyAdminUpdate: vi.fn(async () => true) }));

const fake = db as any;
const day = (n: number) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const [docA, docB] = doctorsFor("primary-care").map((d) => d.name);
const TOKEN = "a".repeat(32);
const row = (over: object = {}) => ({ ref: "MH-TEST01", service: "primary-care", doctor: docA, date: day(3), time: "9:00 AM", name: "Ada Obi", email: "ada@example.com", phone: "", notes: "", manageToken: TOKEN, ...over });
const seed = (over: object = {}) => fake.booking.create({ data: row(over) });
const call = (fn: any, token: string, body?: unknown, ip?: string) =>
  fn(new Request("http://t/x", { method: "POST", headers: ip ? { "x-forwarded-for": ip } : {}, body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body) }), { params: { token } });

beforeEach(() => { fake.reset(); vi.clearAllMocks(); });

describe("POST /api/manage/[token]/cancel", () => {
  it("cancels the visit, frees the slot and tells the patient and the admin", async () => {
    await seed();
    const res = await call(cancel, TOKEN);
    expect(res.status).toBe(200);
    expect(fake.count()).toBe(0);
    expect(sendCancellation).toHaveBeenCalledWith(expect.objectContaining({ ref: "MH-TEST01", email: "ada@example.com" }));
    expect(notifyAdminUpdate).toHaveBeenCalledWith("cancelled", expect.objectContaining({ ref: "MH-TEST01" }));
    await expect(seed({ manageToken: "b".repeat(32) })).resolves.toBeDefined(); // the slot can be booked again
  });
  it("returns 404 for unknown or malformed links and sends nothing", async () => {
    await seed();
    for (const t of ["z".repeat(32), "short", "../../etc/passwd"]) expect((await call(cancel, t)).status).toBe(404);
    expect(fake.count()).toBe(1);
    expect(sendCancellation).not.toHaveBeenCalled();
  });
  it("can't cancel the same visit twice", async () => {
    await seed();
    expect((await call(cancel, TOKEN)).status).toBe(200);
    expect((await call(cancel, TOKEN)).status).toBe(404);
  });
  it("refuses to change a visit that has already taken place", async () => {
    await seed({ date: day(-1) });
    expect((await call(cancel, TOKEN)).status).toBe(409);
    expect(fake.count()).toBe(1);
  });
  it("rate limits repeated attempts from one IP", async () => {
    for (let i = 0; i < 30; i++) expect((await call(cancel, "z".repeat(32), undefined, "7.7.7.7")).status).toBe(404);
    expect((await call(cancel, "z".repeat(32), undefined, "7.7.7.7")).status).toBe(429);
  });
});

describe("POST /api/manage/[token]/reschedule", () => {
  it("moves the visit, re-arms the reminder and emails everyone", async () => {
    await seed({ reminderSentAt: new Date() });
    const res = await call(reschedule, TOKEN, { date: day(5), time: "1:15 PM" });
    expect(res.status).toBe(200);
    const [b] = await fake.booking.findMany();
    expect(b).toMatchObject({ date: day(5), time: "1:15 PM", reminderSentAt: null, doctor: docA });
    expect(sendRescheduled).toHaveBeenCalledWith(expect.objectContaining({ date: day(5), time: "1:15 PM" }), { date: day(3), time: "9:00 AM" });
    expect(notifyAdminUpdate).toHaveBeenCalledWith("rescheduled", expect.objectContaining({ ref: "MH-TEST01" }), { date: day(3), time: "9:00 AM" });
  });
  it.each([[{ date: "tomorrow", time: "9:00 AM" }], [{ date: day(5), time: "4:20 AM" }], [{ date: day(-2), time: "9:00 AM" }], [{ date: day(200), time: "9:00 AM" }], ["{oops"]])("rejects invalid input %j", async (body) => {
    await seed();
    const res = await call(reschedule, TOKEN, body);
    expect(res.status).toBe(400);
    expect((await fake.booking.findMany())[0].date).toBe(day(3));
  });
  it("rejects moving to the time you already have", async () => {
    await seed();
    expect((await call(reschedule, TOKEN, { date: day(3), time: "9:00 AM" })).status).toBe(400);
  });
  it("returns 409 when the clinician is already booked then, and leaves the visit alone", async () => {
    await seed();
    await seed({ manageToken: "b".repeat(32), ref: "MH-TEST02", date: day(5), time: "1:15 PM", email: "other@example.com" });
    const res = await call(reschedule, TOKEN, { date: day(5), time: "1:15 PM" });
    expect(res.status).toBe(409);
    expect((await fake.booking.findUnique({ where: { manageToken: TOKEN } })).date).toBe(day(3));
    expect(sendRescheduled).not.toHaveBeenCalled();
  });
  it("handles a race: the unique index rejects a late writer with 409", async () => {
    await seed();
    vi.spyOn(fake.booking, "update").mockRejectedValueOnce(Object.assign(new Error("dup"), { code: "P2002" }));
    expect((await call(reschedule, TOKEN, { date: day(5), time: "1:15 PM" })).status).toBe(409);
    expect(sendRescheduled).not.toHaveBeenCalled();
  });
  it("returns 404 for an unknown link and 409 for a visit in the past", async () => {
    expect((await call(reschedule, "z".repeat(32), { date: day(5), time: "1:15 PM" })).status).toBe(404);
    await seed({ date: day(-1) });
    expect((await call(reschedule, TOKEN, { date: day(5), time: "1:15 PM" })).status).toBe(409);
  });
});

describe("daily reminders", () => {
  const run = (auth?: string, fn: any = remind) => fn(new Request("http://t/api/cron/reminders", { headers: auth ? { authorization: auth } : {} }));
  beforeEach(() => { process.env.CRON_SECRET = "s3cret"; });

  it("is closed when no secret is configured", async () => {
    delete process.env.CRON_SECRET;
    expect((await run("Bearer anything")).status).toBe(503);
  });
  it.each([undefined, "Bearer wrong", "s3cret", "Bearer s3cre", "bearer s3cret"])("rejects authorization %j", async (auth) => {
    await seed({ date: day(1) });
    expect((await run(auth)).status).toBe(401);
    expect(sendReminder).not.toHaveBeenCalled();
  });
  it("reminds only tomorrow's visits that haven't had one", async () => {
    await seed({ date: day(1), ref: "MH-DUE" });
    await seed({ date: day(1), time: "10:30 AM", ref: "MH-DONE", manageToken: "b".repeat(32), reminderSentAt: new Date() });
    await seed({ date: day(2), ref: "MH-LATER", manageToken: "c".repeat(32) });
    const res = await run("Bearer s3cret");
    expect(await res.json()).toMatchObject({ due: 1, sent: 1, failed: 0 });
    expect(sendReminder).toHaveBeenCalledTimes(1);
    expect(sendReminder).toHaveBeenCalledWith(expect.objectContaining({ ref: "MH-DUE" }));
  });
  it("never sends the same reminder twice", async () => {
    await seed({ date: day(1) });
    await run("Bearer s3cret");
    const again = await (await run("Bearer s3cret", remindPost)).json();
    expect(again).toMatchObject({ due: 0, sent: 0 });
    expect(sendReminder).toHaveBeenCalledTimes(1);
  });
  it("retries on the next run when sending fails", async () => {
    await seed({ date: day(1) });
    vi.mocked(sendReminder).mockResolvedValueOnce(false);
    expect(await (await run("Bearer s3cret")).json()).toMatchObject({ due: 1, sent: 0, failed: 1 });
    expect(await (await run("Bearer s3cret")).json()).toMatchObject({ due: 1, sent: 1, failed: 0 });
  });
  it("sends a fresh reminder after a visit is rescheduled to tomorrow", async () => {
    await seed({ date: day(4) });
    await call(reschedule, TOKEN, { date: day(1), time: "10:30 AM" });
    expect(await (await run("Bearer s3cret")).json()).toMatchObject({ due: 1, sent: 1 });
  });
});
