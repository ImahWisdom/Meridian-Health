import type { MetadataRoute } from "next";
import { doctors, services } from "@/lib/data";
const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://meridian-health.example.com";
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/services", "/doctors", "/pricing", "/about", "/faq", "/contact", "/book", "/privacy", "/terms", ...services.map((s) => `/services/${s.slug}`), ...doctors.map((d) => `/doctors/${d.slug}`)];
  return pages.map((p) => ({ url: site + p, lastModified: new Date() }));
}
