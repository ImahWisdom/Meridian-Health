import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
export const metadata: Metadata = { title: "Privacy policy", description: "How Meridian Health collects, uses and protects your information.", alternates: { canonical: "/privacy" } };
export default function Privacy() {
  return <LegalPage title="Privacy policy" intro="How we collect, use and protect your information." sections={[
    ["What we collect", ["We collect the details you give us when you book or contact us, such as your name, email address, phone number and notes about your visit."]],
    ["How we use it", ["We use your information to arrange and deliver your visit, send confirmations and respond to your messages. We don’t sell your data or use it for advertising."]],
    ["Who can see it", ["Only you, the clinicians involved in your care and a small number of staff who run the service can see your booking information."]],
    ["How long we keep it", ["We keep booking information for as long as needed to provide care and meet our legal duties, then delete or anonymise it."]],
    ["Your choices", ["You can ask to see, correct or delete your information at any time by contacting us at support@meridian-health.example."]],
    ["Security", ["Data is encrypted in transit, access is restricted, and administrative access is protected by authentication."]],
  ]} />;
}
