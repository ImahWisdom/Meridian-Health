/* eslint-disable @typescript-eslint/no-explicit-any */
// In-memory stand-in for the Prisma client. It reproduces the behaviours the app relies on:
// the unique (doctor, date, time) index (error code P2002) and "record not found" (P2025).
export function createFakeDb() {
  let rows: any[] = []; let n = 0;
  const match = (r: any, where: any = {}) => Object.entries(where).every(([k, v]: [string, any]) => (v && typeof v === "object" && "in" in v ? v.in.includes(r[k]) : r[k] === v));
  const clash = (a: any, b: any) => a.doctor === b.doctor && a.date === b.date && a.time === b.time;
  const err = (message: string, code: string) => Object.assign(new Error(message), { code });
  const booking = {
    findMany: async ({ where }: { where?: any } = {}) => rows.filter((r) => match(r, where)).map((r) => ({ ...r })),
    findUnique: async ({ where }: { where: any }) => { const r = rows.find((x) => match(x, where)); return r ? { ...r } : null; },
    create: async ({ data }: { data: any }) => {
      if (rows.some((r) => clash(r, data))) throw err("Unique constraint failed", "P2002");
      const row = { id: `id${++n}`, createdAt: new Date(), reminderSentAt: null, ...data }; rows.push(row); return { ...row };
    },
    update: async ({ where, data }: { where: any; data: any }) => {
      const i = rows.findIndex((r) => match(r, where));
      if (i < 0) throw err("Record not found", "P2025");
      const next = { ...rows[i], ...data };
      if (rows.some((r, j) => j !== i && clash(r, next))) throw err("Unique constraint failed", "P2002");
      rows[i] = next; return { ...next };
    },
    updateMany: async ({ where, data }: { where: any; data: any }) => { const hit = rows.filter((r) => match(r, where)); hit.forEach((r) => Object.assign(r, data)); return { count: hit.length }; },
    delete: async ({ where }: { where: { id: string } }) => {
      const i = rows.findIndex((r) => r.id === where.id);
      if (i < 0) throw err("Record not found", "P2025");
      return rows.splice(i, 1)[0];
    },
  };
  return { booking, reset() { rows = []; n = 0; }, count: () => rows.length };
}
