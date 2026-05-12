-- CreateTable
CREATE TABLE "EvaluatorUnavailability" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "evaluatorId" TEXT NOT NULL,
    "date" DATETIME NOT NULL,
    "startMin" INTEGER,
    "endMin" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "EvaluatorUnavailability_evaluatorId_fkey" FOREIGN KEY ("evaluatorId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "EvaluatorUnavailability_evaluatorId_date_idx" ON "EvaluatorUnavailability"("evaluatorId", "date");
