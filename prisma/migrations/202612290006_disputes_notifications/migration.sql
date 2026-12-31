CREATE TYPE "DisputeOutcome" AS ENUM ('RETURNED','UNRESOLVED','NEEDS_INFO');
ALTER TABLE "Dispute" ADD COLUMN "outcome" "DisputeOutcome", ADD COLUMN "ownerConfirmedAt" TIMESTAMP(3);
ALTER TABLE "DisputeEvidence" ADD COLUMN "imageName" TEXT;
CREATE TABLE "DisputeDecision" (
 "id" TEXT PRIMARY KEY, "disputeId" TEXT NOT NULL REFERENCES "Dispute"("id") ON DELETE RESTRICT,
 "actorId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE RESTRICT, "outcome" "DisputeOutcome" NOT NULL,
 "reason" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "DisputeDecision_disputeId_createdAt_idx" ON "DisputeDecision"("disputeId","createdAt");
CREATE TABLE "Notification" (
 "id" TEXT PRIMARY KEY, "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
 "text" TEXT NOT NULL, "href" TEXT NOT NULL, "readAt" TIMESTAMP(3), "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "Notification_userId_readAt_createdAt_idx" ON "Notification"("userId","readAt","createdAt");
