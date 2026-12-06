// Fills the database with demo bookings so the admin dashboard has something to show. Safe to re-run.
import { randomBytes } from "node:crypto";
import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
const demo = [
  ["Ngozi Adeyemi", "primary-care", 0, "3:45 PM", "Dr. Amara Okafor", "Sore throat for three days, mild fever."],
  ["Sam Bright", "mental-wellness", 0, "6:00 PM", "Dr. Tunde Bello", "Trouble sleeping for a few weeks."],
  ["Ife Lawal", "skin-care", 1, "10:30 AM", "Dr. Zainab Musa", "Recurring rash on forearms. Photos to follow."],
  ["Kemi Johnson", "long-term-conditions", 1, "1:15 PM", "Dr. Chinedu Eze", "Quarterly diabetes review."],
  ["Tobi Nwosu", "womens-health", 2, "9:00 AM", "Dr. Grace Adeyemi", ""],
  ["Halima Yusuf", "primary-care", 3, "3:45 PM", "Dr. Marcus Reed", "Blood pressure readings have been high at home."],
  ["Daniel Okoro", "mental-wellness", -2, "10:30 AM", "Dr. Samuel Ibe", ""],
  ["Chioma Eze", "skin-care", 4, "9:00 AM", "Dr. Priya Nair", "Acne that has not responded to over-the-counter products."],
];
const day = (offset) => new Date(Date.now() + offset * 864e5).toISOString().slice(0, 10);
for (const [i, [name, service, offset, time, doctor, notes]] of demo.entries()) {
  const ref = `MH-DEMO${i + 1}`;
  const data = { ref, service, doctor, date: day(offset), time, name, notes, phone: i % 2 ? "+1 415 555 01" + String(20 + i) : "", email: `${name.split(" ")[0].toLowerCase()}@example.com` };
  // A fresh private link token is created once; re-running the seed never changes an existing one.
  await db.booking.upsert({ where: { ref }, update: data, create: { ...data, manageToken: randomBytes(24).toString("base64url") } });
}
console.log(`Seeded ${demo.length} demo bookings.`);
await db.$disconnect();
