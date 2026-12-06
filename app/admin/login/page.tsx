"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Icon from "@/components/Icon";

export default function Login() {
  const router = useRouter();
  const [pw, setPw] = useState(""); const [show, setShow] = useState(false); const [caps, setCaps] = useState(false);
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!pw) { setErr("Enter your password."); return; }
    setBusy(true); setErr("");
    try {
      const res = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw }) });
      if (res.ok) { router.push("/admin"); router.refresh(); return; }
      setErr(res.status === 429 ? "Too many attempts. Please wait a few minutes and try again." : "That password isn’t correct. Check it and try again.");
    } catch { setErr("We couldn’t reach the server. Check your connection and try again."); }
    setBusy(false);
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <aside className="hidden flex-col justify-between bg-brand-900 p-12 text-white lg:flex">
        <div className="flex items-center gap-2.5"><span className="grid h-8 w-8 place-items-center rounded-lg bg-lime text-brand-900"><Icon name="plus" className="h-5 w-5" strokeWidth={2.5} /></span><span className="font-display text-xl font-bold">Meridian Admin</span></div>
        <div>
          <h1 className="max-w-md font-display text-4xl font-semibold leading-tight tracking-tight">Run the clinic from one place.</h1>
          <ul className="mt-8 space-y-4 text-[17px] text-white/80">{["See today’s schedule at a glance", "Search every booking in seconds", "Cancel a visit and notify the patient in one click", "Export bookings to a spreadsheet"].map((t) => <li key={t} className="flex items-center gap-3"><Icon name="check" className="h-5 w-5 text-lime" strokeWidth={2.5} />{t}</li>)}</ul>
        </div>
        <p className="text-sm text-white/50">Authorised staff only. Activity may be logged.</p>
      </aside>
      <main className="flex items-center justify-center bg-white px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden"><span className="grid h-8 w-8 place-items-center rounded-lg bg-brand text-white"><Icon name="plus" className="h-5 w-5" strokeWidth={2.5} /></span><span className="font-display text-xl font-bold">Meridian Admin</span></div>
          <h2 className="font-display text-3xl font-semibold tracking-tight">Sign in</h2>
          <p className="mt-2 text-muted">Enter the admin password to manage bookings.</p>
          <form onSubmit={submit} noValidate className="mt-8 space-y-5">
            <div>
              <label htmlFor="pw" className="label">Password</label>
              <div className="relative">
                <input id="pw" type={show ? "text" : "password"} autoComplete="current-password" autoFocus value={pw} aria-invalid={err ? true : undefined} aria-describedby={err ? "pw-error" : undefined}
                  onChange={(e) => { setPw(e.target.value); setErr(""); }} onKeyUp={(e) => setCaps(e.getModifierState("CapsLock"))} onKeyDown={(e) => setCaps(e.getModifierState("CapsLock"))} className="input pr-12" />
                <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} aria-pressed={show} className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted hover:text-ink"><Icon name={show ? "eye-off" : "eye"} className="h-5 w-5" /></button>
              </div>
              {caps && <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-amber-700"><Icon name="alert" className="h-4 w-4" />Caps Lock is on.</p>}
              {err && <p id="pw-error" role="alert" className="mt-1.5 flex items-start gap-1.5 text-[13px] text-danger"><Icon name="alert" className="mt-px h-4 w-4 shrink-0" />{err}</p>}
            </div>
            <button disabled={busy} className="btn btn-primary w-full">{busy && <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden><circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".3" strokeWidth="3" /><path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>}{busy ? "Signing in…" : "Sign in"}</button>
          </form>
          <Link href="/" className="mt-8 inline-flex items-center gap-1.5 text-sm text-muted hover:text-brand"><Icon name="arrow-left" className="h-4 w-4" />Back to website</Link>
        </div>
      </main>
    </div>
  );
}
