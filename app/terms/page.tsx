import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
export const metadata: Metadata = { title: "Terms of service", description: "The terms that apply when you use Meridian Health.", alternates: { canonical: "/terms" } };
export default function Terms() {
  return <LegalPage title="Terms of service" intro="The terms that apply when you use Meridian Health." sections={[
    ["Using the service", ["Meridian Health provides video visits with licensed clinicians. You must give accurate information and be at least 18, or have a parent or guardian with you."]],
    ["Not for emergencies", ["Our service is not for emergencies. If you think you may be having a medical emergency, call your local emergency number immediately."]],
    ["Clinical decisions", ["Clinicians use their professional judgement and may decide that a video visit isn’t suitable, or that you need in-person care."]],
    ["Bookings and changes", ["You can ask us to change or cancel a booking by contacting us. We may cancel a booking if a clinician becomes unavailable, and we’ll let you know."]],
    ["Payments", ["Prices are shown before you confirm a visit. Where a payment is taken, you’ll receive a receipt by email."]],
    ["Changes to these terms", ["We may update these terms from time to time. Continuing to use the service means you accept the updated terms."]],
  ]} />;
}
