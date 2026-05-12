-- CreateTable
CREATE TABLE "EvaluatorAvailability" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "evaluatorId" TEXT NOT NULL,
    "dayOfWeek" TEXT NOT NULL,
    "startMin" INTEGER NOT NULL,
    "endMin" INTEGER NOT NULL,
    CONSTRAINT "EvaluatorAvailability_evaluatorId_fkey" FOREIGN KEY ("evaluatorId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "EvaluatorAvailability_evaluatorId_dayOfWeek_idx" ON "EvaluatorAvailability"("evaluatorId", "dayOfWeek");
