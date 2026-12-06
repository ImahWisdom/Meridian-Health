import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import Icon from "@/components/Icon";
import { EmergencyNote, PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Contact us", description: "Get in touch with Meridian Health for booking help, billing questions or press enquiries. We reply within one business day.", alternates: { canonical: "/contact" } };
const ways = [["mail", "Email", "support@meridian-health.example", "We reply within one business day."], ["phone", "Phone", "(555) 010-0199", "Daily, 7am to 11pm."], ["message", "Booking help", "Use the form", "Include your booking reference if you have one."]];

export default function Contact() {
  return (
    <>
      <PageHeader title="We’re here to help" body="Questions about booking, billing or how Meridian works? Send us a message and a real person will reply." />
      <div className="container-x grid gap-12 py-14 lg:grid-cols-[1fr_1.2fr] lg:gap-16 lg:py-20">
        <div>
          <ul className="space-y-6">{ways.map(([i, t, v, n]) => <li key={t} className="flex gap-4"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-sage-100 text-brand"><Icon name={i} /></span><div><h2 className="font-display text-lg font-semibold">{t}</h2><p className="font-medium">{v}</p><p className="text-[15px] text-muted">{n}</p></div></li>)}</ul>
          <div className="mt-10"><EmergencyNote><strong>In an emergency</strong>, call your local emergency number. Please don’t use this form for urgent medical problems.</EmergencyNote></div>
        </div>
        <ContactForm />
      </div>
    </>
  );
}
