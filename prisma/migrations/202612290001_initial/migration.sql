-- Initial schema for a new SandaBor database. No existing tables are altered.
CREATE TYPE "ListingType" AS ENUM ('BARTER', 'REQUEST', 'RENTAL');
CREATE TYPE "ListingStatus" AS ENUM ('DRAFT', 'PENDING_REVIEW', 'ACTIVE', 'PAUSED', 'ARCHIVED');
CREATE TYPE "RentalPeriod" AS ENUM ('HOURLY', 'DAILY', 'WEEKLY', 'MONTHLY');
CREATE TYPE "FulfillmentType" AS ENUM ('BARTER', 'RENTAL');

CREATE TABLE "User" ("id" TEXT NOT NULL PRIMARY KEY, "email" TEXT NOT NULL, "emailVerified" BOOLEAN NOT NULL DEFAULT false, "name" TEXT NOT NULL, "image" TEXT, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL);
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE TABLE "Session" ("id" TEXT NOT NULL PRIMARY KEY, "expiresAt" TIMESTAMP(3) NOT NULL, "token" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL, "ipAddress" TEXT, "userAgent" TEXT, "userId" TEXT NOT NULL, CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE);
CREATE UNIQUE INDEX "Session_token_key" ON "Session"("token");
CREATE INDEX "Session_userId_idx" ON "Session"("userId");
CREATE TABLE "Account" ("id" TEXT NOT NULL PRIMARY KEY, "accountId" TEXT NOT NULL, "providerId" TEXT NOT NULL, "userId" TEXT NOT NULL, "accessToken" TEXT, "refreshToken" TEXT, "idToken" TEXT, "accessTokenExpiresAt" TIMESTAMP(3), "refreshTokenExpiresAt" TIMESTAMP(3), "scope" TEXT, "password" TEXT, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "Account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE);
CREATE UNIQUE INDEX "Account_providerId_accountId_key" ON "Account"("providerId", "accountId");
CREATE INDEX "Account_userId_idx" ON "Account"("userId");
CREATE TABLE "Verification" ("id" TEXT NOT NULL PRIMARY KEY, "identifier" TEXT NOT NULL, "value" TEXT NOT NULL, "expiresAt" TIMESTAMP(3) NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL);
CREATE INDEX "Verification_identifier_idx" ON "Verification"("identifier");
CREATE TABLE "Listing" ("id" TEXT NOT NULL PRIMARY KEY, "ownerId" TEXT NOT NULL, "type" "ListingType" NOT NULL, "status" "ListingStatus" NOT NULL DEFAULT 'DRAFT', "title" TEXT NOT NULL, "description" TEXT NOT NULL, "category" TEXT NOT NULL, "locationId" TEXT NOT NULL, "condition" TEXT NOT NULL, "imageUrls" TEXT[] NOT NULL, "exchangeWanted" TEXT, "acceptsOther" BOOLEAN, "fulfillmentTypes" "FulfillmentType"[] NOT NULL, "requestedPeriod" TEXT, "rentalPrice" INTEGER, "rentalPeriod" "RentalPeriod", "refundableDeposit" INTEGER, "productValue" INTEGER, "returnTerms" TEXT, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "Listing_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE);
CREATE INDEX "Listing_status_type_createdAt_idx" ON "Listing"("status", "type", "createdAt");
CREATE INDEX "Listing_ownerId_status_idx" ON "Listing"("ownerId", "status");
CREATE INDEX "Listing_locationId_status_idx" ON "Listing"("locationId", "status");
