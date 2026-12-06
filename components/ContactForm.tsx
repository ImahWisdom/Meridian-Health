"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import Field, { aria } from "./Field";
import Icon from "./Icon";
import { contactSchema, firstErrors, suggestEmail } from "@/lib/validation";

const topics = ["General question", "Booking help", "Billing", "Partnerships and press"];
type F = { name: string; email: string; topic: string; message: string };

export default function ContactForm() {
  const [f, setF] = useState<F>({ name: "", email: "", topic: "", message: "" });
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [server, setServer] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const errors = useMemo(() => { const r = contactSchema.safeParse(f); return r.success ? {} : firstErrors(r.error); }, [f]) as Record<string, string>;
  const err = (k: string) => server[k] ?? (touched[k] ? errors[k] : undefined);
  const set = (k: keyof F) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => { setF({ ...f, [k]: e.target.value }); setServer(({ [k]: _x, ...rest }) => rest); setBanner(""); };
  const blur = (k: string) => () => setTouched((t) => ({ ...t, [k]: true }));
  const sug = suggestEmail(f.email);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const keys = Object.keys(f);
    setTouched(Object.fromEntries(keys.map((k) => [k, true])));
    const bad = keys.find((k) => errors[k]);
    if (bad) { document.getElementById(bad)?.focus(); return; }
    setBusy(true); setBanner("");
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
      const data = await res.json().catch(() => ({}));
      if (res.ok) setSent(true);
      else { if (data.fields) setServer(data.fields); setBanner(data.error ?? "Something went wrong. Please try again."); }
    } catch { setBanner("We couldn’t reach the server. Check your connection and try again."); }
    finally { setBusy(false); }
  }

  if (sent) return (
    <div role="status" className="rounded-2xl border border-line bg-white p-8 text-center shadow-card">
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-brand text-white"><Icon name="check" strokeWidth={2.5} /></span>
      <h2 className="mt-5 font-display text-2xl font-semibold">Message sent</h2>
      <p className="mt-2 text-muted">Thanks, {f.name.split(" ")[0]}. We’ll reply to {f.email} within one business day.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3"><Link href="/" className="btn btn-primary">Back to home</Link><button className="btn btn-outline" onClick={() => { setSent(false); setF({ name: "", email: "", topic: "", message: "" }); setTouched({}); }}>Send another message</button></div>
    </div>
  );
  return (
    <form noValidate onSubmit={submit} className="space-y-5 rounded-2xl border border-line bg-white p-6 shadow-card sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="name" label="Full name" error={err("name")}><input {...aria("name", err("name"))} className="input" autoComplete="name" value={f.name} onChange={set("name")} onBlur={blur("name")} /></Field>
        <Field id="email" label="Email" error={err("email")}><input {...aria("email", err("email"))} className="input" type="email" autoComplete="email" inputMode="email" value={f.email} onChange={set("email")} onBlur={blur("email")} /></Field>
      </div>
      {sug && !err("email") && <p className="-mt-2 text-[13px] text-muted">Did you mean <button type="button" className="font-medium text-brand underline" onClick={() => setF({ ...f, email: sug })}>{sug}</button>?</p>}
      <Field id="topic" label="Topic" error={err("topic")}><select {...aria("topic", err("topic"))} className="input" value={f.topic} onChange={set("topic")} onBlur={blur("topic")}><option value="" disabled>Choose a topic</option>{topics.map((t) => <option key={t}>{t}</option>)}</select></Field>
      <Field id="message" label="Message" error={err("message")} hint={`${f.message.trim().length}/1000`}><textarea {...aria("message", err("message"), true)} className="input min-h-[140px]" value={f.message} onChange={set("message")} onBlur={blur("message")} /></Field>
      {banner && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-danger">{banner}</p>}
      <button disabled={busy} className="btn btn-primary w-full sm:w-auto">{busy ? "Sending…" : "Send message"}</button>
    </form>
  );
}
