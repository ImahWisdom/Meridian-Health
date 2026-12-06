"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Icon from "./Icon";
import { services } from "@/lib/data";

const nav = [["/services", "Services"], ["/doctors", "Doctors"], ["/pricing", "Pricing"], ["/about", "About"], ["/faq", "FAQ"]];

function Logo({ light }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand text-white"><svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 5v14M5 12h14" /></svg></span>
      <span className={`font-display text-xl font-bold tracking-tight ${light ? "text-white" : "text-ink"}`}>Meridian<span className="font-medium text-muted"> Health</span></span>
    </span>
  );
}

export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [navigating, setNavigating] = useState(false);
  useEffect(() => { setOpen(false); setNavigating(false); }, [path]);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      setNavigating(true);
      clearTimeout(timer);
      timer = setTimeout(() => setNavigating(false), 15000);
    };
    document.addEventListener("click", onClick);
    return () => { document.removeEventListener("click", onClick); clearTimeout(timer); };
  }, []);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);
  if (path.startsWith("/admin")) return <>{children}</>;
  const active = (h: string) => path === h || path.startsWith(h + "/");

  return (
    <>
      {navigating && <div role="progressbar" aria-label="Loading page" className="fixed inset-x-0 top-0 z-[70] h-1 overflow-hidden bg-brand-900/20"><div className="h-full w-1/3 animate-bar bg-lime" /></div>}
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
      <div className="bg-brand-900 text-[13px] text-white/90">
        <div className="container-x flex h-9 items-center justify-between gap-4">
          <p>Same-day video visits, 7 days a week. Visits from $29.</p>
          <Link href="/book" className="hidden font-medium underline-offset-4 hover:underline sm:block">Book now</Link>
        </div>
      </div>
      <header className="sticky top-0 z-40 border-b border-line bg-white">
        <div className="container-x flex h-16 items-center gap-8">
          <Link href="/" aria-label="Meridian Health home" className="mr-auto lg:mr-0"><Logo /></Link>
          <nav aria-label="Main" className="hidden flex-1 gap-7 lg:flex">
            {nav.map(([h, l]) => <Link key={h} href={h} aria-current={active(h) ? "page" : undefined} className={`text-[15px] font-medium transition-colors ${active(h) ? "text-brand" : "text-muted hover:text-ink"}`}>{l}</Link>)}
          </nav>
          <Link href="/contact" className="hidden text-[15px] font-medium text-muted hover:text-ink lg:block">Contact</Link>
          <Link href="/book" className="btn btn-primary hidden !py-2 lg:inline-flex">Book a visit</Link>
          <button aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)} className="grid h-10 w-10 place-items-center rounded-lg border border-line lg:hidden"><Icon name={open ? "x" : "menu"} /></button>
        </div>
        {open && (
          <nav id="mobile-menu" aria-label="Mobile" className="border-t border-line bg-white px-5 pb-5 pt-2 lg:hidden">
            {[...nav, ["/contact", "Contact"]].map(([h, l]) => <Link key={h} href={h} aria-current={active(h) ? "page" : undefined} className="block border-b border-line py-3.5 text-[17px] font-medium">{l}</Link>)}
            <Link href="/book" className="btn btn-primary mt-4 w-full">Book a visit</Link>
          </nav>
        )}
      </header>
      <main id="main" tabIndex={-1} className="outline-none">{children}</main>
      <footer className="border-t border-line bg-sage-50">
        <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-[15px] leading-relaxed text-muted">Licensed clinicians by video, seven days a week. Prescriptions, test orders and records in one place.</p>
          </div>
          <div>
            <h2 className="text-sm font-semibold">Care</h2>
            <ul className="mt-4 space-y-2.5 text-[15px] text-muted">{services.map((s) => <li key={s.slug}><Link href={`/services/${s.slug}`} className="hover:text-brand">{s.name}</Link></li>)}</ul>
          </div>
          <div>
            <h2 className="text-sm font-semibold">Company</h2>
            <ul className="mt-4 space-y-2.5 text-[15px] text-muted">{[["/about", "About us"], ["/doctors", "Our doctors"], ["/pricing", "Pricing"], ["/faq", "FAQ"], ["/contact", "Contact"]].map(([h, l]) => <li key={h}><Link href={h} className="hover:text-brand">{l}</Link></li>)}</ul>
          </div>
          <div>
            <h2 className="text-sm font-semibold">Get in touch</h2>
            <ul className="mt-4 space-y-2.5 text-[15px] text-muted">
              <li className="flex items-center gap-2"><Icon name="mail" className="h-4 w-4" />support@meridian-health.example</li>
              <li className="flex items-center gap-2"><Icon name="phone" className="h-4 w-4" />(555) 010-0199</li>
              <li className="flex items-center gap-2"><Icon name="clock" className="h-4 w-4" />Daily, 7am to 11pm</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-line">
          <div className="container-x flex flex-col gap-3 py-6 text-[13px] leading-relaxed text-muted lg:flex-row lg:items-center lg:justify-between">
            <p>If you think you may be having a medical emergency, call your local emergency number. Do not use this service.</p>
            <p className="flex flex-wrap gap-x-5 gap-y-1"><Link href="/privacy" className="hover:text-brand">Privacy</Link><Link href="/terms" className="hover:text-brand">Terms</Link><span>© {new Date().getFullYear()} Meridian Health</span></p>
          </div>
          <p className="container-x pb-6 text-[12px] text-muted/80">Meridian Health is a fictional clinic created as a portfolio project. Nothing on this site is medical advice.</p>
        </div>
      </footer>
    </>
  );
}
