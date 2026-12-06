import type { Metadata } from "next";
import DoctorGrid from "@/components/DoctorGrid";
import { CtaBand, PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Our doctors", description: "Meet the licensed, board-certified clinicians who see you by video. Filter by service and book with the one you prefer.", alternates: { canonical: "/doctors" } };

export default function Doctors() {
  return (
    <>
      <PageHeader title="Clinicians you can get to know" body="Every Meridian doctor is licensed, board-certified and experienced in video care. See the same clinician every time, or take the first available." />
      <section className="container-x py-14 lg:py-20"><DoctorGrid /></section>
      <CtaBand title="Book with the clinician you prefer" body="Choose a doctor and a time. Most patients are seen within minutes of their appointment." />
    </>
  );
}
