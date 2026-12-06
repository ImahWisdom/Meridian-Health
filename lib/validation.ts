import { z } from "zod";
import { ANY, doctors, services, times } from "./data";

/** Practical email pattern: dot-atom local part, dotted domain labels, and an alphabetic TLD of 2+ letters. */
export const EMAIL_RE = /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/;
const LOCAL_CHARS = /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~.-]+$/;
const LABEL = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/;

/** Returns a specific, human message about what is wrong with an email address, or null when it is valid. */
export function emailError(raw: string): string | null {
  const v = raw.trim();
  if (!v) return "Enter your email address.";
  if (/\s/.test(v)) return "Email addresses can’t contain spaces.";
  const parts = v.split("@");
  if (parts.length < 2) return "Your email is missing an @, like name@example.com.";
  if (parts.length > 2) return "Your email has more than one @.";
  const [local, domain] = parts;
  if (!local) return "Add the part before the @, like name@example.com.";
  if (!domain) return "Add a domain after the @, like name@example.com.";
  if (local.length > 64) return "The part before the @ is too long.";
  if (local.startsWith(".") || local.endsWith(".") || local.includes("..")) return "The part before the @ can’t start or end with a dot, or have two dots in a row.";
  if (!LOCAL_CHARS.test(local)) return "The part before the @ has a character that isn’t allowed.";
  if (!domain.includes(".")) return "The domain after the @ needs an ending like .com, for example name@example.com.";
  const labels = domain.split(".");
  if (labels.some((l) => l === "")) return "The domain can’t start or end with a dot, or have two dots in a row.";
  if (!labels.every((l) => LABEL.test(l))) return "The domain has a character that isn’t allowed.";
  if (!/^[A-Za-z]{2,}$/.test(labels[labels.length - 1])) return "The domain ending (like .com) must be at least two letters.";
  if (v.length > 254) return "That email address is too long.";
  return EMAIL_RE.test(v) ? null : "That doesn’t look like a valid email address.";
}

const TYPOS: Record<string, string> = { "gmial.com": "gmail.com", "gmai.com": "gmail.com", "gnail.com": "gmail.com", "gmail.co": "gmail.com", "gmail.con": "gmail.com", "yaho.com": "yahoo.com", "yahoo.co": "yahoo.com", "hotmial.com": "hotmail.com", "hotmail.con": "hotmail.com", "outlok.com": "outlook.com", "outlook.con": "outlook.com", "icloud.con": "icloud.com" };
/** Suggests a fix for common domain typos, e.g. ada@gmial.com becomes ada@gmail.com. */
export function suggestEmail(raw: string): string | null {
  const [local, domain] = raw.trim().split("@");
  const fix = domain && TYPOS[domain.toLowerCase()];
  return local && fix ? `${local}@${fix}` : null;
}

export function nameError(raw: string): string | null {
  const v = raw.trim();
  if (!v) return "Enter your full name.";
  if (v.length < 2) return "Your name needs at least 2 characters.";
  if (v.length > 80) return "Please keep your name under 80 characters.";
  if (!/^[\p{L}][\p{L}\p{M}'’.\- ]*$/u.test(v)) return "Names can only include letters, spaces, hyphens and apostrophes.";
  if (v.split(/\s+/).length < 2) return "Enter your first and last name.";
  return null;
}

export function phoneError(raw: string): string | null {
  const v = raw.trim();
  if (!v) return null; // optional
  if (!/^[+\d\s().-]+$/.test(v)) return "Phone numbers can only include digits, spaces, + ( ) and -.";
  const digits = v.replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 15 || v.indexOf("+") > 0) return "Enter a valid phone number, like +1 415 555 0123.";
  return null;
}

export const notesError = (v: string) => (v.trim().length > 500 ? "Please keep notes under 500 characters." : null);
export const messageError = (v: string) => (v.trim().length < 10 ? "Tell us a little more (at least 10 characters)." : v.trim().length > 1000 ? "Please keep your message under 1,000 characters." : null);

const iso = (d: Date) => d.toISOString().slice(0, 10);
export function dateError(v: string): string | null {
  if (!v) return "Choose a date.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(Date.parse(v)) || iso(new Date(v + "T00:00:00Z")) !== v) return "Choose a valid date.";
  if (v < iso(new Date())) return "Choose a date that isn’t in the past.";
  if (v > iso(new Date(Date.now() + 90 * 864e5))) return "Visits can be booked up to 90 days ahead.";
  return null;
}

const check = (fn: (v: string) => string | null) => (v: string, ctx: z.RefinementCtx) => { const m = fn(v); if (m) ctx.addIssue({ code: z.ZodIssueCode.custom, message: m }); };
const oneOf = (list: string[], message: string) => z.enum(list as [string, ...string[]], { errorMap: () => ({ message }) });

export const bookingSchema = z.object({
  service: oneOf(services.map((s) => s.slug), "Choose a service."),
  doctor: oneOf([ANY, ...doctors.map((d) => d.name)], "Choose a clinician."),
  date: z.string().superRefine(check(dateError)),
  time: oneOf(times, "Choose a time."),
  name: z.string().trim().superRefine(check(nameError)),
  email: z.string().trim().superRefine(check(emailError)).transform((v) => v.toLowerCase()),
  phone: z.string().trim().superRefine(check(phoneError)).default(""),
  notes: z.string().trim().superRefine(check(notesError)).default(""),
}).superRefine((b, ctx) => {
  const d = doctors.find((x) => x.name === b.doctor);
  if (d && !d.services.includes(b.service)) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["doctor"], message: "That clinician doesn’t offer this service. Choose another, or pick first available." });
});

export const contactSchema = z.object({
  name: z.string().trim().superRefine(check(nameError)),
  email: z.string().trim().superRefine(check(emailError)).transform((v) => v.toLowerCase()),
  topic: oneOf(["General question", "Booking help", "Billing", "Partnerships and press"], "Choose a topic."),
  message: z.string().trim().superRefine(check(messageError)),
});

/** First error message per field, for showing next to inputs. */
export function firstErrors(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const i of error.issues) { const k = String(i.path[0] ?? "form"); if (!out[k]) out[k] = i.message; }
  return out;
}

export const rescheduleSchema = z.object({
  date: z.string().superRefine(check(dateError)),
  time: oneOf(times, "Choose a time."),
});
