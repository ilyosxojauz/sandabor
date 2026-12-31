-- pg_trgm supports the catalog's case-insensitive substring searches.
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX "Listing_public_created_id_idx" ON "Listing" ("createdAt" DESC,"id" DESC) WHERE "status"='ACTIVE';
CREATE INDEX "Listing_public_type_created_idx" ON "Listing" ("type","createdAt" DESC,"id" DESC) WHERE "status"='ACTIVE';
CREATE INDEX "Listing_public_category_created_idx" ON "Listing" ("category","createdAt" DESC,"id" DESC) WHERE "status"='ACTIVE';
CREATE INDEX "Listing_public_location_created_idx" ON "Listing" ("locationId","createdAt" DESC,"id" DESC) WHERE "status"='ACTIVE';
CREATE INDEX "Listing_public_condition_created_idx" ON "Listing" ("condition","createdAt" DESC,"id" DESC) WHERE "status"='ACTIVE';
CREATE INDEX "Listing_public_title_id_idx" ON "Listing" ("title","id") WHERE "status"='ACTIVE';
CREATE INDEX "Listing_public_rate_id_idx" ON "Listing" ("rentalPrice","id") WHERE "status"='ACTIVE';
CREATE INDEX "Listing_public_title_trgm_idx" ON "Listing" USING GIN ("title" gin_trgm_ops) WHERE "status"='ACTIVE';
CREATE INDEX "Listing_public_description_trgm_idx" ON "Listing" USING GIN ("description" gin_trgm_ops) WHERE "status"='ACTIVE';
CREATE INDEX "Listing_public_category_trgm_idx" ON "Listing" USING GIN ("category" gin_trgm_ops) WHERE "status"='ACTIVE';
CREATE INDEX "Listing_public_exchange_trgm_idx" ON "Listing" USING GIN ("exchangeWanted" gin_trgm_ops) WHERE "status"='ACTIVE';
