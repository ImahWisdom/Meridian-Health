import Link from "next/link";
import Icon from "./Icon";

export const initials = (n: string) => n.replace("Dr. ", "").split(" ").map((w) => w[0]).slice(0, 2).join("");

export function Stars({ value = 5, className = "h-4 w-4" }: { value?: number; className?: string }) {
  return <span className="inline-flex text-amber-500" role="img" aria-label={`${value} out of 5 stars`}>{Array.from({ length: Math.round(value) }, (_, i) => <Icon key={i} name="star" className={className} strokeWidth={0} />)}</span>;
}

export function Avatar({ name, tone, className = "h-14 w-14 text-lg" }: { name: string; tone: string; className?: string }) {
  return <span aria-hidden className={`grid shrink-0 place-items-center rounded-xl font-display font-semibold ${tone} ${className}`}>{initials(name)}</span>;
}

export function Heading({ title, body, className = "" }: { title: string; body?: string; className?: string }) {
  return (
    <div className={`max-w-2xl ${className}`}>
      <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-[2.5rem] sm:leading-[1.1]">{title}</h2>
      {body && <p className="mt-4 text-lg leading-relaxed text-muted">{body}</p>}
    </div>
  );
}

export function PageHeader({ title, body, children }: { title: string; body?: string; children?: React.ReactNode }) {
  return (
    <header className="border-b border-line bg-sage-50">
      <div className="container-x py-14 lg:py-20">
        <h1 className="max-w-3xl font-display text-4xl font-semibold tracking-tight sm:text-5xl lg:text-[3.5rem] lg:leading-[1.05]">{title}</h1>
        {body && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">{body}</p>}
        {children}
      </div>
    </header>
  );
}

export function Breadcrumb({ items }: { items: [string, string?][] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-muted">
      {items.map(([label, href], i) => (
        <span key={label} className="inline-flex items-center gap-1.5">
          {i > 0 && <Icon name="chevron-right" className="h-3.5 w-3.5" />}
          {href ? <Link href={href} className="hover:text-brand">{label}</Link> : <span aria-current="page" className="text-ink">{label}</span>}
        </span>
      ))}
    </nav>
  );
}

export function CtaBand({ title, body }: { title: string; body: string }) {
  return (
    <section className="container-x pb-16 lg:pb-24">
      <div className="flex flex-col items-start justify-between gap-8 rounded-2xl bg-brand-900 px-7 py-12 text-white sm:px-12 lg:flex-row lg:items-center">
        <div className="max-w-xl">
          <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>
          <p className="mt-3 text-lg text-white/75">{body}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/book" className="btn btn-lime">Book a visit</Link>
          <Link href="/contact" className="btn border border-white/25 text-white hover:bg-white/10">Talk to us</Link>
        </div>
      </div>
    </section>
  );
}

export function EmergencyNote({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex gap-3 rounded-xl border border-amber-300 bg-amber-50 p-5 text-[15px] leading-relaxed text-amber-950">
      <Icon name="alert" className="mt-0.5 h-5 w-5 shrink-0" />
      <div>{children}</div>
    </div>
  );
}
