/*
  Warnings:

  - You are about to drop the column `serviceType` on the `AppointmentRequest` table. All the data in the column will be lost.
  - Added the required column `services` to the `AppointmentRequest` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_AppointmentRequest" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "firstName" TEXT NOT NULL,
    "middleName" TEXT,
    "lastName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "whatsApp" TEXT NOT NULL,
    "domRepId" TEXT NOT NULL,
    "services" TEXT NOT NULL,
    "scheduledDate" DATETIME,
    "patientId" TEXT,
    "evaluatorId" TEXT,
    "ipAddress" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AppointmentRequest_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "Patient" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "AppointmentRequest_evaluatorId_fkey" FOREIGN KEY ("evaluatorId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_AppointmentRequest" ("createdAt", "domRepId", "email", "evaluatorId", "firstName", "id", "ipAddress", "lastName", "middleName", "patientId", "phone", "scheduledDate", "whatsApp") SELECT "createdAt", "domRepId", "email", "evaluatorId", "firstName", "id", "ipAddress", "lastName", "middleName", "patientId", "phone", "scheduledDate", "whatsApp" FROM "AppointmentRequest";
DROP TABLE "AppointmentRequest";
ALTER TABLE "new_AppointmentRequest" RENAME TO "AppointmentRequest";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
