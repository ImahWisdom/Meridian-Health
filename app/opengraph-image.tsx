import { ogImage } from "@/lib/og";
export const runtime = "edge";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Meridian Health: see a doctor online today";
export default function Image() { return ogImage("See a doctor today, from wherever you are.", "Video visits with licensed clinicians in about eight minutes"); }
