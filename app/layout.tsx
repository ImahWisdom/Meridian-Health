import type { Metadata, Viewport } from "next";
import SiteChrome from "@/components/SiteChrome";
import { display, sans } from "@/lib/fonts";
import "./globals.css";

const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://meridian-health.example.com";
export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: "Meridian Health | See a doctor by video today", template: "%s | Meridian Health" },
  description: "Video visits with licensed clinicians, usually within minutes. Primary care, mental wellness, skin care, women’s health and long-term condition support, from $29.",
  openGraph: { type: "website", siteName: "Meridian Health", locale: "en_US" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#0E5A4A" };
const ld = { "@context": "https://schema.org", "@type": "MedicalOrganization", name: "Meridian Health", url: site, description: "Online primary care, mental health, dermatology and chronic condition care by video.", medicalSpecialty: ["PrimaryCare", "Psychiatric", "Dermatology"] };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
