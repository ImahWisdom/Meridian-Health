import Link from "next/link";
export default function NotFound() {
  return (
    <div className="container-x py-28 text-center">
      <p className="font-display text-7xl font-semibold text-brand">404</p>
      <h1 className="mt-4 font-display text-3xl font-semibold">We couldn’t find that page</h1>
      <p className="mx-auto mt-3 max-w-md text-muted">It may have moved, or the link might be wrong. Try one of these instead.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3"><Link href="/" className="btn btn-primary">Go home</Link><Link href="/services" className="btn btn-outline">Browse services</Link><Link href="/book" className="btn btn-outline">Book a visit</Link></div>
    </div>
  );
}
