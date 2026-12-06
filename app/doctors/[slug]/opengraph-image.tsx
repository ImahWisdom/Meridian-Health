import { doctors } from "@/lib/data";
import { ogImage } from "@/lib/og";
export const runtime = "edge";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Meridian Health doctor profile";
export default function Image({ params }: { params: { slug: string } }) {
  const d = doctors.find((x) => x.slug === params.slug);
  return ogImage(d?.name ?? "Our doctors", d ? `${d.role}, ${d.years} years in practice` : "Meridian Health");
}
