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
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "assigned" BOOLEAN NOT NULL DEFAULT false,
    "patientId" TEXT,
    "evaluatorId" TEXT,
    "ipAddress" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AppointmentRequest_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "Patient" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "AppointmentRequest_evaluatorId_fkey" FOREIGN KEY ("evaluatorId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_AppointmentRequest" ("createdAt", "domRepId", "email", "evaluatorId", "firstName", "id", "ipAddress", "lastName", "middleName", "patientId", "phone", "scheduledDate", "services", "status", "whatsApp") SELECT "createdAt", "domRepId", "email", "evaluatorId", "firstName", "id", "ipAddress", "lastName", "middleName", "patientId", "phone", "scheduledDate", "services", "status", "whatsApp" FROM "AppointmentRequest";
DROP TABLE "AppointmentRequest";
ALTER TABLE "new_AppointmentRequest" RENAME TO "AppointmentRequest";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
