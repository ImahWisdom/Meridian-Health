import type { Metadata } from "next";
import Dashboard from "@/components/admin/Dashboard";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function Admin() {
  const rows = await db.booking.findMany({ select: { id: true, ref: true, service: true, doctor: true, date: true, time: true, name: true, email: true, phone: true, notes: true, createdAt: true } });
  return <Dashboard rows={rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }))} today={new Date().toISOString().slice(0, 10)} />;
}
