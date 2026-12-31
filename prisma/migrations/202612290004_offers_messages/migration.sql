CREATE TYPE "OfferStatus" AS ENUM ('PENDING','ACCEPTED','DECLINED','WITHDRAWN');
CREATE TABLE "Offer" (
 "id" TEXT PRIMARY KEY, "listingId" TEXT NOT NULL REFERENCES "Listing"("id") ON DELETE RESTRICT,
 "senderId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE RESTRICT,
 "ownerId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE RESTRICT,
 "offeredListingId" TEXT REFERENCES "Listing"("id") ON DELETE SET NULL,
 "kind" "FulfillmentType" NOT NULL, "status" "OfferStatus" NOT NULL DEFAULT 'PENDING',
 "offeredDescription" TEXT NOT NULL, "expectedDescription" TEXT,
 "rentalStart" DATE, "rentalEnd" DATE, "rentalTerms" TEXT,
 "rentalPrice" INTEGER, "rentalPeriod" "RentalPeriod", "refundableDeposit" INTEGER,
 "productValue" INTEGER, "returnTerms" TEXT, "senderAcknowledgedAt" TIMESTAMP(3), "ownerAcknowledgedAt" TIMESTAMP(3),
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
 CONSTRAINT "Offer_distinct_participants" CHECK ("senderId" <> "ownerId")
);
CREATE UNIQUE INDEX "Offer_one_pending_per_sender_listing" ON "Offer" ("listingId","senderId") WHERE "status" = 'PENDING';
CREATE INDEX "Offer_listingId_status_idx" ON "Offer"("listingId","status");
CREATE INDEX "Offer_senderId_createdAt_idx" ON "Offer"("senderId","createdAt");
CREATE INDEX "Offer_ownerId_createdAt_idx" ON "Offer"("ownerId","createdAt");
CREATE TABLE "Conversation" ("id" TEXT PRIMARY KEY, "offerId" TEXT NOT NULL UNIQUE REFERENCES "Offer"("id") ON DELETE RESTRICT, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL);
CREATE TABLE "Message" ("id" TEXT PRIMARY KEY, "conversationId" TEXT NOT NULL REFERENCES "Conversation"("id") ON DELETE RESTRICT, "senderId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE RESTRICT, "body" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "readAt" TIMESTAMP(3));
CREATE INDEX "Message_conversationId_createdAt_idx" ON "Message"("conversationId","createdAt");
