CREATE TABLE "UserSettings" (
 "userId" TEXT PRIMARY KEY REFERENCES "User"("id") ON DELETE CASCADE,
 "displayName" TEXT NOT NULL DEFAULT '',
 "phone" TEXT NOT NULL DEFAULT '',
 "bio" TEXT NOT NULL DEFAULT '',
 "locationId" TEXT NOT NULL DEFAULT '',
 "profilePublic" BOOLEAN NOT NULL DEFAULT false,
 "phonePublic" BOOLEAN NOT NULL DEFAULT false,
 "locationPublic" BOOLEAN NOT NULL DEFAULT false,
 "mutedEvents" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
 "blockedIds" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[]
);
