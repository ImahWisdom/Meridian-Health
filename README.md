# Meridian Health
A telehealth website built as a portfolio project. Next.js 14 (App Router), TypeScript, Tailwind CSS, Prisma, PostgreSQL, Zod, Vitest.

## Run locally
    docker compose up -d          # local Postgres (or use a free Neon database)
    cp .env.example .env          # then set ADMIN_PASSWORD, ADMIN_SECRET and CRON_SECRET
    npm install
    npm run db:deploy             # create or update the tables
    npm run db:seed               # optional demo bookings
    npm run dev                   # or: npm run preview  (production build, much faster to click around)

## Features
- Pages: home, services (plus a page per service), doctors (plus a profile per doctor), pricing, about, FAQ, contact, privacy, terms, booking and a custom 404.
- Booking: a three-step form with inline validation. Every rule (name, email, phone, date, clinician-for-service) lives in `lib/validation.ts` and runs in the browser and again on the server. Email checks give specific messages and suggest fixes for typos like gmial.com.
- Booking API: `GET /api/slots` lists free times; `POST /api/bookings` validates, assigns a clinician who offers the service for "first available", and returns 409 for a taken slot. A unique (doctor, date, time) index prevents double-booking even under race conditions.
- Patient self-service: every confirmation, reschedule and reminder email carries a private link (`/manage/<token>`, a 192-bit random token, `noindex`, no referrer). The patient can reschedule with the same clinician or cancel. Changes re-check availability, use the same unique index, email the patient (with an updated calendar invite) and alert the admin.
- Reminder emails: `GET/POST /api/cron/reminders` emails everyone with a visit tomorrow (UTC date). It needs `Authorization: Bearer <CRON_SECRET>`, claims each booking before sending so overlapping runs can't double-send, retries failures on the next run, and re-arms when a visit is rescheduled. A GitHub Actions workflow calls it daily.
- Notifications: the patient gets a confirmation with a calendar invite; you get an email (`ADMIN_EMAIL`) and/or a Slack or Discord message (`NOTIFY_WEBHOOK_URL`) for bookings, patient changes and contact messages. Patient replies go to `ADMIN_EMAIL`, and replying to an alert goes straight to the patient. Failures never block a booking.
- Admin dashboard at `/admin` (not linked, `noindex`): HMAC-signed HttpOnly session cookie, middleware-protected pages and API, today's schedule, clinician load, search and filters, detail drawer, cancel with confirmation, CSV export (formula-injection safe), auto-refresh every 30 seconds.
- SEO: per-page metadata and canonicals, JSON-LD (organisation, physician, FAQ), sitemap, robots, generated social cards and favicon.
- Accessibility: skip link, visible focus, labelled form errors, keyboard-friendly menus and dialogs, reduced-motion support.


## Performance
Public pages (including the booking page) are prerendered, so in production every page responds in tens of milliseconds. `npm run dev` compiles each page the first time you open it, which feels slow. To see the real speed locally, run `npm run preview` and open http://localhost:3000.


