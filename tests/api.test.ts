/* eslint-disable @typescript-eslint/no-explicit-any */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { db } from "@/lib/db";
import { notifyAdmin, notifyContact, sendCancellation, sendConfirmation } from "@/lib/email";
import { POST } from "@/app/api/bookings/route";
import { POST as postContact } from "@/app/api/contact/route";
import { GET } from "@/app/api/slots/route";
import { DELETE } from "@/app/api/admin/bookings/[id]/route";
import { ANY, doctorsFor, times } from "@/lib/data";

vi.mock("@/lib/db", async () => ({ db: (await import("./fakeDb")).createFakeDb() }));
vi.mock("@/lib/email", () => ({ sendConfirmation: vi.fn(async () => true), sendCancellation: vi.fn(async () => true), notifyAdmin: vi.fn(async () => true), notifyContact: vi.fn(async () => true) }));
const fake = db as any;
const DATE = new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10);
const pool = doctorsFor("primary-care");
const body = { service: "primary-care", doctor: ANY, date: DATE, time: "9:00 AM", name: "Ada Obi", email: "ada@example.com" };
const req = (b: unknown, ip?: string, url = "http://t/api/bookings") => new Request(url, { method: "POST", headers: ip ? { "x-forwarded-for": ip } : {}, body: typeof b === "string" ? b : JSON.stringify(b) });
const post = (b: unknown, ip?: string) => POST(req(b, ip));
const del = (id: string) => DELETE(new Request("http://t/x", { method: "DELETE" }), { params: { id } });

beforeEach(() => { fake.reset(); vi.clearAllMocks(); });

describe("POST /api/bookings", () => {
  it("creates a booking, assigns a clinician for the service, confirms and alerts the admin", async () => {
    const res = await post({ ...body, phone: "+1 415 555 0123", notes: "Sore throat" });
    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json.ref).toMatch(/^MH-[A-Z0-9]+$/);
    expect(json.doctor).toBe(pool[0].name);
    expect(json.emailed).toBe(true);
    expect(json.manageToken).toBe((await fake.booking.findMany())[0].manageToken);
    expect(json.manageToken).toMatch(/^[A-Za-z0-9_-]{20,64}$/);
    expect(sendConfirmation).toHaveBeenCalledWith(expect.objectContaining({ email: "ada@example.com", doctor: pool[0].name }));
    expect(notifyAdmin).toHaveBeenCalledWith(expect.objectContaining({ ref: json.ref, phone: "+1 415 555 0123", notes: "Sore throat" }));
    expect((await fake.booking.findMany())[0]).toMatchObject({ phone: "+1 415 555 0123", notes: "Sore throat" });
  });
  it("rejects invalid input with a message per field and notifies nobody", async () => {
    const res = await post({ ...body, email: "ada@example", name: "Ada" });
    expect(res.status).toBe(400);
    const { fields } = await res.json();
    expect(fields.email).toMatch(/ending like \.com/);
    expect(fields.name).toMatch(/first and last/);
    expect(sendConfirmation).not.toHaveBeenCalled();
    expect(notifyAdmin).not.toHaveBeenCalled();
  });
  it("rejects a clinician who doesn’t offer the service", async () => {
    const res = await post({ ...body, service: "skin-care", doctor: pool[0].name });
    expect(res.status).toBe(400);
    expect((await res.json()).fields.doctor).toMatch(/doesn’t offer/);
  });
  it("rejects a body that is not JSON", async () => expect((await POST(req("{oops"))).status).toBe(400));
  it("returns 409 when the chosen clinician is already booked at that time", async () => {
    await post({ ...body, doctor: pool[1].name });
    const res = await post({ ...body, doctor: pool[1].name, email: "other@example.com" });
    expect(res.status).toBe(409);
    expect(fake.count()).toBe(1);
  });
  it("gives each first-available booking a different clinician who offers the service", async () => {
    const assigned: string[] = [];
    for (let i = 0; i < pool.length; i++) assigned.push((await (await post(body)).json()).doctor);
    expect(new Set(assigned).size).toBe(pool.length);
    expect(assigned.every((n) => pool.some((d) => d.name === n))).toBe(true);
  });
  it("returns 409 once every clinician for the service is booked", async () => {
    for (let i = 0; i < pool.length; i++) await post(body);
    expect((await post(body)).status).toBe(409);
    expect(fake.count()).toBe(pool.length);
  });
  it("handles a race: the unique index rejects a late writer with 409 and sends nothing", async () => {
    vi.spyOn(fake.booking, "create").mockRejectedValueOnce(Object.assign(new Error("dup"), { code: "P2002" }));
    const res = await post({ ...body, doctor: pool[0].name });
    expect(res.status).toBe(409);
    expect(sendConfirmation).not.toHaveBeenCalled();
    expect(notifyAdmin).not.toHaveBeenCalled();
  });
  it("rethrows unexpected database errors instead of hiding them", async () => {
    vi.spyOn(fake.booking, "create").mockRejectedValueOnce(new Error("disk full"));
    await expect(post(body)).rejects.toThrow("disk full");
  });
  it("still succeeds when the confirmation email fails", async () => {
    vi.mocked(sendConfirmation).mockResolvedValueOnce(false);
    const res = await post(body);
    expect(res.status).toBe(201);
    expect((await res.json()).emailed).toBe(false);
  });
});

describe("GET /api/slots", () => {
  const get = (qs: string) => GET(new Request(`http://t/api/slots?${qs}`));
  it("lists free times for first available", async () => expect((await (await get(`date=${DATE}&service=primary-care`)).json()).slots).toEqual(times));
  it("drops a time after it is booked for that clinician", async () => {
    await post({ ...body, doctor: pool[0].name });
    const { slots } = await (await get(`date=${DATE}&doctor=${encodeURIComponent(pool[0].name)}`)).json();
    expect(slots).not.toContain("9:00 AM");
  });
  it.each(["", "date=tomorrow", `date=${DATE}`, `date=${DATE}&service=nope`, `date=${DATE}&doctor=Dr.%20Nobody&service=primary-care`])("rejects bad query %j with 400", async (qs) => {
    expect((await get(qs)).status).toBe(400);
  });
});

describe("DELETE /api/admin/bookings/[id]", () => {
  it("cancels, frees the slot for rebooking and emails the patient", async () => {
    await post({ ...body, doctor: pool[0].name });
    const id = (await fake.booking.findMany())[0].id;
    expect((await del(id)).status).toBe(200);
    expect(sendCancellation).toHaveBeenCalledWith(expect.objectContaining({ id, email: "ada@example.com" }));
    expect((await post({ ...body, doctor: pool[0].name, email: "next@example.com" })).status).toBe(201);
  });
  it("returns 404 for an unknown booking and sends nothing", async () => {
    expect((await del("missing")).status).toBe(404);
    expect(sendCancellation).not.toHaveBeenCalled();
  });
});

describe("POST /api/contact", () => {
  const msg = { name: "Ada Obi", email: "ada@example.com", topic: "Billing", message: "I have a question about my receipt." };
  const send = (b: unknown, ip?: string) => postContact(req(b, ip, "http://t/api/contact"));
  it("forwards a valid message to the admin", async () => {
    expect((await send(msg)).status).toBe(200);
    expect(notifyContact).toHaveBeenCalledWith(expect.objectContaining({ email: "ada@example.com", topic: "Billing" }));
  });
  it("rejects invalid input with field messages", async () => {
    const res = await send({ ...msg, email: "ada@", message: "Hi" });
    expect(res.status).toBe(400);
    const { fields } = await res.json();
    expect(fields.email).toBeDefined(); expect(fields.message).toBeDefined();
    expect(notifyContact).not.toHaveBeenCalled();
  });
  it("rate limits repeated messages from one IP", async () => {
    for (let i = 0; i < 5; i++) expect((await send(msg, "8.8.8.8")).status).toBe(200);
    expect((await send(msg, "8.8.8.8")).status).toBe(429);
  });
});

describe("rate limiting bookings", () => {
  it("returns 429 after 5 booking attempts from one IP", async () => {
    for (let i = 0; i < 5; i++) expect((await post(body, "9.9.9.9")).status).not.toBe(429);
    expect((await post(body, "9.9.9.9")).status).toBe(429);
    expect(fake.count()).toBe(pool.length);
  });
});
