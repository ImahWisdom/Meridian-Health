import { services } from "./data";
import { buildIcs, prettyDate } from "./ics";

export type BookingInfo = { ref: string; service: string; doctor: string; date: string; time: string; name: string; email: string; phone?: string; notes?: string; manageToken?: string };
type When = { date: string; time: string };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const site = () => process.env.NEXT_PUBLIC_SITE_URL ?? "https://meridian-health.example.com";
const serviceName = (slug: string) => services.find((s) => s.slug === slug)?.name ?? slug;
const whenOf = (b: When) => `${prettyDate(b.date)} at ${b.time}`;
const manageUrl = (b: { manageToken?: string }) => (b.manageToken ? `${site()}/manage/${b.manageToken}` : undefined);
const manageAction = (b: { manageToken?: string }) => { const href = manageUrl(b); return href ? { href, label: "Change or cancel your visit" } : undefined; };

/** Where patient replies should land. Without ADMIN_EMAIL there is nobody to reply to, so emails point to the contact page instead. */
const replyAddress = () => process.env.ADMIN_EMAIL || undefined;
const helpLine = () => replyAddress()
  ? `Need help? Reply to this email and quote your reference. <a href="${site()}" style="color:#0E5A4A">${site().replace(/^https?:\/\//, "")}</a>`
  : `Need help? <a href="${site()}/contact" style="color:#0E5A4A">Contact us</a> and quote your reference.`;

/** Sends through Resend's REST API. Without RESEND_API_KEY it logs instead, so local dev works. Never throws. */
export async function sendEmail({ replyTo, ...msg }: { to: string; subject: string; html: string; text: string; replyTo?: string; attachments?: { filename: string; content: string }[] }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) { console.log(`[email skipped: no RESEND_API_KEY] to=${msg.to} subject="${msg.subject}"`); if (process.env.NODE_ENV !== "production") console.log(msg.text); return false; }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.EMAIL_FROM ?? "Meridian Health <onboarding@resend.dev>", ...msg, to: [msg.to], ...(replyTo ? { reply_to: replyTo } : {}) }),
    });
    if (!res.ok) console.error("Email failed:", res.status, await res.text());
    return res.ok;
  } catch (e) { console.error("Email error:", e); return false; }
}

function layout(heading: string, intro: string, rows: [string, string][], footer: string, action?: { href: string; label: string }) {
  const table = rows.map(([k, v]) => `<tr><td style="padding:11px 0;color:#52635F;border-bottom:1px solid #E5EEEA;vertical-align:top">${k}</td><td style="padding:11px 0;text-align:right;font-weight:600;border-bottom:1px solid #E5EEEA">${esc(v)}</td></tr>`).join("");
  const button = action ? `<p style="margin:24px 0 0"><a href="${action.href}" style="display:inline-block;background:#0E5A4A;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:8px">${esc(action.label)}</a></p>` : "";
  return `<div style="background:#F3F7F5;padding:32px 16px;font-family:Arial,Helvetica,sans-serif;color:#0E1F1C"><div style="max-width:520px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;border:1px solid #DDE5E1">
<div style="background:#0E5A4A;padding:20px 28px;color:#fff;font-size:19px;font-weight:bold">Meridian Health</div>
<div style="padding:28px"><h1 style="margin:0 0 12px;font-size:22px">${esc(heading)}</h1><p style="margin:0 0 20px;line-height:1.6;color:#33423F">${intro}</p>
<table width="100%" cellspacing="0" style="font-size:15px">${table}</table>${button}
<p style="margin:24px 0 0;color:#52635F;font-size:13px;line-height:1.6">${footer}</p></div></div></div>`;
}

const first = (b: BookingInfo) => esc(b.name.split(" ")[0]);
const link = (b: BookingInfo) => { const u = manageUrl(b); return u ? `\nChange or cancel: ${u}` : ""; };

export function sendConfirmation(b: BookingInfo) {
  const when = whenOf(b);
  return sendEmail({
    to: b.email,
    subject: `Your visit is confirmed: ${prettyDate(b.date)}, ${b.time}`,
    html: layout("Your visit is confirmed", `Hi ${first(b)}, you’re booked in. A calendar invite is attached.`,
      [["Reference", b.ref], ["Service", serviceName(b.service)], ["Clinician", b.doctor], ["When", when]], helpLine(), manageAction(b)),
    replyTo: replyAddress(),
    text: `Hi ${b.name}, your visit is confirmed.\nReference: ${b.ref}\nService: ${serviceName(b.service)}\nClinician: ${b.doctor}\nWhen: ${when}${link(b)}`,
    attachments: [{ filename: "visit.ics", content: Buffer.from(buildIcs(b)).toString("base64") }],
  });
}

export function sendRescheduled(b: BookingInfo, from: When) {
  const when = whenOf(b);
  return sendEmail({
    to: b.email,
    subject: `Your visit has moved to ${prettyDate(b.date)}, ${b.time}`,
    html: layout("Your visit has been rescheduled", `Hi ${first(b)}, your visit is now at the time below. An updated calendar invite is attached.`,
      [["Reference", b.ref], ["Clinician", b.doctor], ["New time", when], ["Previously", whenOf(from)]], helpLine(), manageAction(b)),
    replyTo: replyAddress(),
    text: `Hi ${b.name}, your visit ${b.ref} has moved to ${when} (previously ${whenOf(from)}).${link(b)}`,
    attachments: [{ filename: "visit.ics", content: Buffer.from(buildIcs(b, 1)).toString("base64") }],
  });
}

export function sendReminder(b: BookingInfo) {
  const when = whenOf(b);
  return sendEmail({
    to: b.email,
    subject: `Reminder: your visit is tomorrow at ${b.time}`,
    html: layout("Your visit is tomorrow", `Hi ${first(b)}, a quick reminder about your visit. Have your medicines list and questions ready, and check your camera and microphone.`,
      [["Reference", b.ref], ["Service", serviceName(b.service)], ["Clinician", b.doctor], ["When", when]], helpLine(), manageAction(b)),
    replyTo: replyAddress(),
    text: `Hi ${b.name}, a reminder that your visit ${b.ref} with ${b.doctor} is tomorrow: ${when}.${link(b)}`,
  });
}

export function sendCancellation(b: BookingInfo) {
  const when = whenOf(b);
  return sendEmail({
    to: b.email,
    subject: "Your visit has been cancelled",
    html: layout("Your visit was cancelled", `Hi ${first(b)}, the visit below has been cancelled. You can book a new time whenever you like.`,
      [["Reference", b.ref], ["Clinician", b.doctor], ["Was booked for", when]],
      `<a href="${site()}/book" style="color:#0E5A4A">Book another visit</a>`),
    replyTo: replyAddress(),
    text: `Hi ${b.name}, your visit (${b.ref}) with ${b.doctor} on ${when} has been cancelled. Book again at ${site()}/book`,
  });
}

// Admin alerts: an email to ADMIN_EMAIL and/or a chat message to NOTIFY_WEBHOOK_URL (Slack, Discord and similar).
const plain = (s: string) => s.replace(/[<>@]/g, "").slice(0, 300);
async function webhook(text: string) {
  const url = process.env.NOTIFY_WEBHOOK_URL;
  if (!url) return false;
  try {
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, content: text }) });
    if (!r.ok) console.error("Webhook failed:", r.status);
    return r.ok;
  } catch (e) { console.error("Webhook error:", e); return false; }
}
async function alertAdmin(subject: string, heading: string, intro: string, rows: [string, string][], text: string, replyTo: string) {
  const to = process.env.ADMIN_EMAIL;
  const mail = to ? sendEmail({ to, subject, replyTo, html: layout(heading, intro, rows, "", { href: `${site()}/admin`, label: "Open the admin dashboard" }), text }) : Promise.resolve(false);
  const [m, h] = await Promise.all([mail, webhook(text)]);
  return m || h;
}

export function notifyAdmin(b: BookingInfo) {
  const rows: [string, string][] = [["Reference", b.ref], ["Patient", b.name], ["Email", b.email], ...(b.phone ? [["Phone", b.phone] as [string, string]] : []), ["Service", serviceName(b.service)], ["Clinician", b.doctor], ["When", whenOf(b)], ...(b.notes ? [["Notes", b.notes] as [string, string]] : [])];
  return alertAdmin(`New booking: ${b.name}, ${prettyDate(b.date)} ${b.time}`, "New booking", "A patient just booked a visit.", rows,
    `New booking ${b.ref}: ${plain(b.name)} with ${b.doctor} (${serviceName(b.service)}) on ${whenOf(b)}.`, b.email);
}

/** Tells the admin when a patient cancels or reschedules through their private link. */
export function notifyAdminUpdate(kind: "cancelled" | "rescheduled", b: BookingInfo, from?: When) {
  const rows: [string, string][] = [["Reference", b.ref], ["Patient", b.name], ["Email", b.email], ["Service", serviceName(b.service)], ["Clinician", b.doctor], [kind === "cancelled" ? "Was booked for" : "Now", whenOf(b)], ...(from ? [["Previously", whenOf(from)] as [string, string]] : [])];
  return alertAdmin(`Booking ${kind}: ${b.name}`, `Booking ${kind} by the patient`, `A patient ${kind} their visit using their private link.`, rows,
    `Booking ${b.ref} ${kind} by ${plain(b.name)}: ${b.doctor}, ${whenOf(b)}${from ? ` (was ${whenOf(from)})` : ""}.`, b.email);
}

export function notifyContact(c: { name: string; email: string; topic: string; message: string }) {
  return alertAdmin(`New message: ${c.topic}`, "New contact message", "Someone sent a message through the contact form.",
    [["Name", c.name], ["Email", c.email], ["Topic", c.topic], ["Message", c.message]], `New message from ${plain(c.name)} (${plain(c.topic)}): ${plain(c.message)}`, c.email);
}
