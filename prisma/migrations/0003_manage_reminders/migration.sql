-- Safe to run more than once: every step checks first.

-- AlterTable
ALTER TABLE "Booking" ADD COLUMN IF NOT EXISTS "manageToken" TEXT,
ADD COLUMN IF NOT EXISTS "reminderSentAt" TIMESTAMP(3);

-- Give existing bookings a private link token, then make the column required
UPDATE "Booking" SET "manageToken" = md5(random()::text || clock_timestamp()::text || "id") || md5("id" || random()::text) WHERE "manageToken" IS NULL;
ALTER TABLE "Booking" ALTER COLUMN "manageToken" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "Booking_manageToken_key" ON "Booking"("manageToken");
