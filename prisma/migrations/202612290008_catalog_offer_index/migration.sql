-- The public visibility predicate also checks whether a listing was offered in
-- an unfinished accepted agreement.
CREATE INDEX "Offer_public_offered_accepted_idx" ON "Offer" ("offeredListingId") WHERE "status"='ACCEPTED' AND "offeredListingId" IS NOT NULL;
