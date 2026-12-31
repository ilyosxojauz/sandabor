ALTER TYPE "ListingStatus" ADD VALUE IF NOT EXISTS 'COMPLETED';
ALTER TABLE "Listing" ADD COLUMN "ownerPaused" BOOLEAN NOT NULL DEFAULT false;
CREATE TYPE "AgreementStatus" AS ENUM ('HANDOVER_PENDING','RENTAL_ACTIVE','RETURN_PENDING','COMPLETED','CANCELLED','DISPUTED');
CREATE TYPE "DisputeStatus" AS ENUM ('OPEN','IN_REVIEW','RESOLVED');
CREATE TYPE "ConfirmationPhase" AS ENUM ('HANDOVER','RETURN');
CREATE TABLE "Agreement" (
 "id" TEXT PRIMARY KEY, "offerId" TEXT NOT NULL UNIQUE REFERENCES "Offer"("id") ON DELETE RESTRICT,
 "status" "AgreementStatus" NOT NULL DEFAULT 'HANDOVER_PENDING',
 "rentalStart" DATE, "rentalEnd" DATE, "rentalPrice" INTEGER, "rentalPeriod" "RentalPeriod",
 "refundableDeposit" INTEGER, "productValue" INTEGER, "returnTerms" TEXT, "rentalTerms" TEXT,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL
);
CREATE TABLE "AgreementConfirmation" (
 "id" TEXT PRIMARY KEY, "agreementId" TEXT NOT NULL REFERENCES "Agreement"("id") ON DELETE RESTRICT,
 "actorId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE RESTRICT, "phase" "ConfirmationPhase" NOT NULL,
 "condition" TEXT, "evidence" TEXT, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 UNIQUE ("agreementId","actorId","phase")
);
CREATE TABLE "AgreementEvent" (
 "id" TEXT PRIMARY KEY, "agreementId" TEXT NOT NULL REFERENCES "Agreement"("id") ON DELETE RESTRICT,
 "actorId" TEXT REFERENCES "User"("id") ON DELETE RESTRICT, "kind" TEXT NOT NULL, "detail" TEXT,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "AgreementEvent_agreementId_createdAt_idx" ON "AgreementEvent"("agreementId","createdAt");
CREATE TABLE "Dispute" (
 "id" TEXT PRIMARY KEY, "agreementId" TEXT NOT NULL UNIQUE REFERENCES "Agreement"("id") ON DELETE RESTRICT,
 "openedBy" TEXT NOT NULL REFERENCES "User"("id") ON DELETE RESTRICT, "reason" TEXT NOT NULL,
 "status" "DisputeStatus" NOT NULL DEFAULT 'OPEN', "decision" TEXT, "moderatorId" TEXT REFERENCES "User"("id") ON DELETE RESTRICT,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL
);
CREATE INDEX "Dispute_status_createdAt_idx" ON "Dispute"("status","createdAt");
CREATE TABLE "DisputeEvidence" (
 "id" TEXT PRIMARY KEY, "disputeId" TEXT NOT NULL REFERENCES "Dispute"("id") ON DELETE RESTRICT,
 "actorId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE RESTRICT, "detail" TEXT NOT NULL,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "DisputeEvidence_disputeId_createdAt_idx" ON "DisputeEvidence"("disputeId","createdAt");
INSERT INTO "Agreement" ("id","offerId","status","rentalStart","rentalEnd","rentalPrice","rentalPeriod","refundableDeposit","productValue","returnTerms","rentalTerms","createdAt","updatedAt")
 SELECT 'legacy_'||"id","id",'HANDOVER_PENDING',"rentalStart","rentalEnd","rentalPrice","rentalPeriod","refundableDeposit","productValue","returnTerms","rentalTerms","updatedAt",CURRENT_TIMESTAMP FROM "Offer" WHERE "status"='ACCEPTED';
INSERT INTO "AgreementEvent" ("id","agreementId","kind","detail")
 SELECT 'legacy_event_'||"id","id",'CREATED','Avval qabul qilingan taklifdan ko‘chirildi.' FROM "Agreement";
