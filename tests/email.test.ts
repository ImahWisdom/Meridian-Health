import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { notifyAdmin, notifyAdminUpdate, notifyContact, sendCancellation, sendConfirmation, sendEmail, sendReminder, sendRescheduled } from "@/lib/email";

const b = { ref: "MH-ABC123", service: "primary-care", doctor: "Dr. Amara Okafor", date: "2099-01-15", time: "3:45 PM", name: "Ada Obi", email: "ada@example.com" };
const fetchMock = vi.fn(async () => new Response("{}", { status: 200 }));
const calls = () => fetchMock.mock.calls as unknown as [string, { body: string }][];
const sent = () => JSON.parse(calls()[0][1].body);
const to = (url: string) => calls().find(([u]) => u === url)?.[1].body;

beforeEach(() => { vi.stubGlobal("fetch", fetchMock); process.env.RESEND_API_KEY = "re_test"; });
afterEach(() => { fetchMock.mockClear(); vi.unstubAllGlobals(); delete process.env.RESEND_API_KEY; delete process.env.ADMIN_EMAIL; delete process.env.NOTIFY_WEBHOOK_URL; });

describe("email", () => {
  it("skips sending when no API key is set", async () => {
    delete process.env.RESEND_API_KEY;
    vi.spyOn(console, "log").mockImplementation(() => {});
    expect(await sendEmail({ to: "a@b.co", subject: "s", html: "h", text: "t" })).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it("calls Resend with a bearer token", async () => {
    expect(await sendConfirmation(b)).toBe(true);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, { headers: Record<string, string> }];
    expect(url).toBe("https://api.resend.com/emails");
    expect(init.headers.Authorization).toBe("Bearer re_test");
    expect(sent().to).toEqual(["ada@example.com"]);
  });
  it("attaches a calendar invite with the right 30 minute window", async () => {
    await sendConfirmation(b);
    const ics = Buffer.from(sent().attachments[0].content, "base64").toString();
    expect(ics).toContain("DTSTART:20990115T154500");
    expect(ics).toContain("DTEND:20990115T161500");
    expect(ics).toContain("SUMMARY:Video visit with Dr. Amara Okafor");
  });
  it("escapes HTML in patient-supplied names", async () => {
    await sendConfirmation({ ...b, name: "<script>alert(1)</script> Ada" });
    expect(sent().html).not.toContain("<script>");
    expect(sent().html).toContain("&lt;script&gt;");
  });
  it("reports failure instead of throwing when Resend errors", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    fetchMock.mockResolvedValueOnce(new Response("bad", { status: 500 }));
    expect(await sendConfirmation(b)).toBe(false);
    fetchMock.mockRejectedValueOnce(new Error("network down"));
    expect(await sendConfirmation(b)).toBe(false);
  });

  describe("admin alerts", () => {
    const hook = "https://hooks.example.com/abc";
    it("emails the admin and posts to the webhook, stripping mentions from chat text", async () => {
      process.env.ADMIN_EMAIL = "owner@example.com"; process.env.NOTIFY_WEBHOOK_URL = hook;
      expect(await notifyAdmin({ ...b, name: "<b>Ada@everyone</b> Obi", phone: "+1 415 555 0123", notes: "<img src=x>" })).toBe(true);
      const mail = JSON.parse(to("https://api.resend.com/emails")!);
      expect(mail.to).toEqual(["owner@example.com"]);
      expect(mail.html).toContain("+1 415 555 0123");
      expect(mail.html).not.toContain("<img");
      const chat = JSON.parse(to(hook)!);
      expect(chat.text).toContain("MH-ABC123");
      expect(chat.text).not.toMatch(/[<>@]/);
      expect(chat.content).toBe(chat.text);
    });
    it("does nothing when neither an admin email nor a webhook is configured", async () => {
      vi.spyOn(console, "log").mockImplementation(() => {});
      expect(await notifyAdmin(b)).toBe(false);
      expect(fetchMock).not.toHaveBeenCalled();
    });
    it("still reports success when only the webhook works", async () => {
      process.env.NOTIFY_WEBHOOK_URL = hook;
      expect(await notifyAdmin(b)).toBe(true);
    });
    it("survives a failing webhook", async () => {
      process.env.NOTIFY_WEBHOOK_URL = hook;
      vi.spyOn(console, "error").mockImplementation(() => {});
      fetchMock.mockRejectedValueOnce(new Error("down"));
      expect(await notifyAdmin(b)).toBe(false);
    });
    it("alerts the admin about contact messages", async () => {
      process.env.ADMIN_EMAIL = "owner@example.com";
      expect(await notifyContact({ name: "Ada Obi", email: "ada@example.com", topic: "Billing", message: "Question about my receipt" })).toBe(true);
      expect(JSON.parse(to("https://api.resend.com/emails")!).subject).toContain("Billing");
    });
  });
});

describe("reply-to addresses", () => {
  const rb = { ref: "MH-ABC123", service: "primary-care", doctor: "Dr. Amara Okafor", date: "2099-01-15", time: "3:45 PM", name: "Ada Obi", email: "ada@example.com" };
  const body = () => JSON.parse((fetchMock.mock.calls[0] as unknown as [string, { body: string }])[1].body);
  beforeEach(() => { vi.stubGlobal("fetch", fetchMock); process.env.RESEND_API_KEY = "re_test"; });
  afterEach(() => { fetchMock.mockClear(); vi.unstubAllGlobals(); delete process.env.RESEND_API_KEY; delete process.env.ADMIN_EMAIL; });

  it("sends patient confirmations with replies going to the admin", async () => {
    process.env.ADMIN_EMAIL = "owner@example.com";
    await sendConfirmation(rb);
    expect(body().reply_to).toBe("owner@example.com");
    expect(body().html).toContain("Reply to this email");
  });
  it("points patients to the contact page when there is no admin address", async () => {
    await sendConfirmation(rb);
    expect(body().reply_to).toBeUndefined();
    expect(body().html).not.toContain("Reply to this email");
    expect(body().html).toContain("/contact");
  });
  it("sends cancellations with replies going to the admin", async () => {
    process.env.ADMIN_EMAIL = "owner@example.com";
    await sendCancellation(rb);
    expect(body().reply_to).toBe("owner@example.com");
  });
  it("lets the admin reply straight to the patient or sender", async () => {
    process.env.ADMIN_EMAIL = "owner@example.com";
    await notifyAdmin(rb);
    expect(body().reply_to).toBe("ada@example.com");
    fetchMock.mockClear();
    await notifyContact({ name: "Tobi Nwosu", email: "tobi@example.com", topic: "Billing", message: "Question about my receipt" });
    expect(body().reply_to).toBe("tobi@example.com");
  });
});

describe("manage links, reschedules and reminders", () => {
  const mb = { ref: "MH-ABC123", service: "primary-care", doctor: "Dr. Amara Okafor", date: "2099-01-15", time: "3:45 PM", name: "Ada Obi", email: "ada@example.com", manageToken: "tok_abc123_private" };
  const out = () => JSON.parse((fetchMock.mock.calls[0] as unknown as [string, { body: string }])[1].body);
  beforeEach(() => { vi.stubGlobal("fetch", fetchMock); process.env.RESEND_API_KEY = "re_test"; process.env.NEXT_PUBLIC_SITE_URL = "https://clinic.example.com"; });
  afterEach(() => { fetchMock.mockClear(); vi.unstubAllGlobals(); delete process.env.RESEND_API_KEY; delete process.env.NEXT_PUBLIC_SITE_URL; delete process.env.NOTIFY_WEBHOOK_URL; delete process.env.ADMIN_EMAIL; });

  it("puts a private change-or-cancel link in the confirmation", async () => {
    await sendConfirmation(mb);
    expect(out().html).toContain("https://clinic.example.com/manage/tok_abc123_private");
    expect(out().text).toContain("https://clinic.example.com/manage/tok_abc123_private");
  });
  it("adds no link when there is no token", async () => {
    await sendConfirmation({ ...mb, manageToken: undefined });
    expect(out().html).not.toContain("/manage/");
  });
  it("sends a reminder that mentions tomorrow and carries the link", async () => {
    process.env.ADMIN_EMAIL = "owner@example.com";
    expect(await sendReminder(mb)).toBe(true);
    expect(out().subject).toContain("tomorrow");
    expect(out().html).toContain("/manage/tok_abc123_private");
    expect(out().reply_to).toBe("owner@example.com");
  });
  it("sends a reschedule email with an updated invite", async () => {
    await sendRescheduled(mb, { date: "2099-01-14", time: "9:00 AM" });
    const ics = Buffer.from(out().attachments[0].content, "base64").toString();
    expect(ics).toContain("SEQUENCE:1");
    expect(ics).toContain("DTSTART:20990115T154500");
    expect(ics).toContain("UID:MH-ABC123@meridian-health");
    expect(out().text).toContain("previously");
  });
  it("tells the admin about patient changes without letting names ping a channel", async () => {
    process.env.NOTIFY_WEBHOOK_URL = "https://hooks.example.com/abc";
    await notifyAdminUpdate("rescheduled", { ...mb, name: "<b>Ada@everyone</b> Obi" }, { date: "2099-01-14", time: "9:00 AM" });
    const chat = JSON.parse((fetchMock.mock.calls[0] as unknown as [string, { body: string }])[1].body);
    expect(chat.text).toContain("rescheduled");
    expect(chat.text).toContain("was");
    expect(chat.text).not.toMatch(/[<>@]/);
  });
});
