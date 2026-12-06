import { services } from "@/lib/data";
import { ogImage } from "@/lib/og";
export const runtime = "edge";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Meridian Health service";
export default function Image({ params }: { params: { slug: string } }) {
  const s = services.find((x) => x.slug === params.slug);
  return ogImage(s ? `${s.name}, online` : "Our services", s ? `Typical wait: ${s.wait}` : "Meridian Health");
}
