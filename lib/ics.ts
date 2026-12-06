export const prettyDate = (d: string) => new Date(d + "T00:00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

/** A 30 minute calendar event in floating local time. Used for the email attachment and the download on the confirmation screen. */
export function buildIcs(b: { ref: string; doctor: string; date: string; time: string }, sequence = 0) {
  const [h, m] = b.time.split(/[: ]/);
  const start = (Number(h) % 12) * 60 + (b.time.endsWith("PM") ? 720 : 0) + Number(m);
  const stamp = (mins: number) => b.date.replace(/-/g, "") + "T" + String(Math.floor(mins / 60) % 24).padStart(2, "0") + String(mins % 60).padStart(2, "0") + "00";
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Meridian Health//EN", "BEGIN:VEVENT", `UID:${b.ref}@meridian-health`, `SEQUENCE:${sequence}`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d{3}/g, "")}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(start + 30)}`,
    `SUMMARY:Video visit with ${b.doctor}`, `DESCRIPTION:Reference ${b.ref}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
}
